export default function Secreats() {
    const secrets = process.env
    return (JSON.stringify(secrets))
}