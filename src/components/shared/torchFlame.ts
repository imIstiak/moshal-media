// Brings the torch photo to life: the flame in the photo streams upward and flickers, and smoke rises above it.
// The canvas is as wide as the logo and at least twice as tall. The photo fills the bottom, the smoke the rest.

// Below 1 is slower than a real torch, which looks restless next to text.
const SPEED = 0.45;

const vertex = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0, 1); }`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D photo;
uniform sampler2D letters;
uniform vec2 size;
uniform float time;
out vec4 color;

float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
    float sum = 0., gain = .5;
    for (int i = 0; i < 5; i++) {
        sum += gain * noise(p);
        p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
        gain *= .5;
    }
    return sum;
}

vec4 torch(vec2 at) {
    vec2 inside = step(vec2(0), at) * step(at, vec2(1));
    return texture(photo, at) * inside.x * inside.y;
}

// "at" runs from the photo's top left corner. "rise" is 0 at the bowl of the torch and 1 at the flame's tip.
vec4 flame(vec2 at) {
    float rise = smoothstep(.56, .04, at.y);
    float loose = smoothstep(.54, .36, at.y);

    // The whole flame leans, stretches and shrinks a little.
    at.x += (noise(vec2(time * .9, 3.)) - .5) * .22 * rise * rise;
    at.y = .56 - (.56 - at.y) * mix(1., .86 + .3 * noise(vec2(time * 1.7, 9.)), loose);

    // Eddies travel up through it, the small ones faster than the large ones.
    at.x += (fbm(vec2(at.x * 3., at.y * 3.5 + time * 1.5)) - .48) * .26 * rise;
    at.x += (noise(vec2(at.x * 11., at.y * 9. + time * 3.6)) - .5) * .05 * loose;
    at.y += (noise(vec2(at.x * 9., at.y * 6. + time * 3.)) - .5) * .07 * loose;

    // The photo slides upward in two overlapping loops. Each jumps back while the other one covers it,
    // and they swap in ragged patches, because a plain fade looks like a ghost.
    float patches = (noise(vec2(at.x * 10., at.y * 7. + time * 2.)) - .5) * .7;
    vec4 layers[2];
    float cover = 0.;
    for (int i = 0; i < 2; i++) {
        float loop = time * .85 + float(i) * .5, phase = fract(loop);
        vec2 slide = vec2((hash(vec2(floor(loop), i)) - .5) * .05 * phase, (phase - .5) * .2);
        layers[i] = torch(at + slide * loose);
        if (i == 0) cover = smoothstep(.35, .65, 1. - abs(2. * phase - 1.) + patches);
    }
    return mix(layers[1], layers[0], cover);
}

// Returns how thick the smoke is, and how much light catches its folds.
vec2 smoke(vec2 p) {
    float up = max(p.y - .74, 0.), top = size.y / size.x;
    // Folding the noise through itself twice gives the curls of real smoke.
    vec2 q = vec2(p.x * 4., p.y * 2.7 - time * .8);
    vec2 fold = vec2(fbm(q), fbm(q + vec2(5.2, 1.3))) - .48;
    vec2 curl = vec2(fbm(q + 3.4 * fold + vec2(1.7, 9.2) + time * .12), fbm(q + 3.4 * fold + vec2(8.3, 2.8) - time * .1)) - .48;
    float wisps = fbm(q * 1.15 + 3.2 * curl);

    float spread = min(up, 1.1);
    float sway = (noise(vec2(up * 2.1 - time * .55, 2.)) - .5) * .42 * spread + fold.x * .75 * spread;
    float across = (p.x - .47 - sway) / (.045 + .17 * spread);
    float column = exp(-across * across) * smoothstep(0., .14, up) * smoothstep(top - .06, 1. + (top - 2.) * 1.3, p.y)
        * smoothstep(0., .14, min(p.x, 1. - p.x));
    float thick = smoothstep(.28, .8, wisps + .16 * column) * column;
    return vec2(1. - exp(-thick * 5.5), clamp(.5 + curl.y * 2.2, 0., 1.));
}

void main() {
    vec2 p = gl_FragCoord.xy / size.x;
    vec2 at = vec2((p.x - .5) * 1.5 + .5, 1. - p.y);

    vec4 fire = p.y < 1.2 ? flame(at) : vec4(0);
    float flicker = .9 + .22 * noise(vec2(time * 7., 1.)) + .1 * noise(vec2(time * 17., 5.));
    fire.rgb *= mix(1., flicker, smoothstep(.72, .5, at.y));

    vec2 haze = p.y > .74 ? smoke(p) : vec2(0);
    // Black, a little lighter on its folds, and lit orange where it leaves the fire.
    vec3 soot = mix(vec3(.02), vec3(.17, .16, .15), haze.y * haze.y) + vec3(.34, .12, .02) * smoothstep(1.02, .8, p.y) * haze.y;
    float cloud = haze.x * .92;
    color = fire + vec4(soot, 1) * cloud * (1. - min(fire.a, 1.));

    // Letters behind the smoke switch from the page's black to its cream where black would be the harder one to read.
    float letter = texture(letters, vec2(p.x, 1. - gl_FragCoord.y / size.y)).a;
    color = mix(color, vec4(.949, .937, .902, 1) * smoothstep(.38, .7, cloud), letter);
}`;

/**
 * Draws over the photo inside "holder" and returns a function that stops it. Without WebGL the photo simply stays.
 * "name" is text the smoke may drift across. "end" is what follows a section that stays on the screen while the page slides over it.
 */
export const startFlame = (holder: HTMLElement, photo: HTMLImageElement, name?: HTMLElement | null, end?: HTMLElement | null) => {
    // A new canvas each time, because one whose context was released cannot be used again.
    const canvas = document.createElement("canvas");
    canvas.className = "size-full";
    const gl = canvas.getContext("webgl2");
    if (!gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // One triangle that covers the whole canvas.
    const corners = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, corners);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const upload = (unit: number, image: TexImageSource) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
    };
    const letters = document.createElement("canvas");
    for (const [unit, image] of [photo, letters].entries()) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        upload(unit, image);
    }
    gl.uniform1i(gl.getUniformLocation(program, "letters"), 1);

    // Copies the name as it stands on the page, and again whenever its font loads or the window is resized.
    let drawn = "";
    const range = document.createRange();
    if (name) range.selectNodeContents(name);
    const copyName = (scale: number) => {
        const pen = letters.getContext("2d");
        if (!name || !pen) return;
        const [text, page] = [range.getBoundingClientRect(), canvas.getBoundingClientRect()];
        const [x, y] = [text.left - page.left, text.top - page.top];
        const { fontWeight, fontSize, fontFamily } = getComputedStyle(name);
        const place = [x.toFixed(1), y.toFixed(1), text.width.toFixed(1), canvas.width, canvas.height].join();
        if (place === drawn) return;
        drawn = place;
        letters.width = canvas.width;
        letters.height = canvas.height;
        pen.scale(scale, scale);
        pen.font = `${fontWeight} ${fontSize} ${fontFamily}`;
        const content = name.textContent ?? "";
        pen.fillText(content, x, y + pen.measureText(content).fontBoundingBoxAscent);
        upload(1, letters);
    };

    const size = gl.getUniformLocation(program, "size");
    const time = gl.getUniformLocation(program, "time");
    let frame = 0;
    const draw = (now: number) => {
        // "data-lit" hides the photo. If the browser takes the context away, the photo comes back.
        holder.toggleAttribute("data-lit", !gl.isContextLost());
        const scale = Math.min(devicePixelRatio, 2);
        const width = Math.round(canvas.clientWidth * scale);
        const height = Math.round(canvas.clientHeight * scale);
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }
        copyName(scale);
        gl.viewport(0, 0, width, height);
        gl.uniform2f(size, width, height);
        gl.uniform1f(time, (now / 1000) * SPEED);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        frame = requestAnimationFrame(draw);
    };

    // Only burns while it is on screen, to spare the battery. The browser does not see that it is covered,
    // so then it burns until "end" has left at the top. The margin counts an "end" that is still below the screen as seen.
    const observer = new IntersectionObserver((entries) => {
        cancelAnimationFrame(frame);
        if (entries.at(-1)?.isIntersecting) frame = requestAnimationFrame(draw);
    }, { rootMargin: end ? "0px 0px 9999px" : "0px" });
    holder.append(canvas);
    observer.observe(end ?? canvas);

    return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        holder.removeAttribute("data-lit");
        canvas.remove();
        gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
};
