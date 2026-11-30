import { Link } from "react-router-dom";

export type Person = { name: string; role: string; study?: string; email: string; phone: string };

function vcard(p: Person) {
  const [first, ...rest] = p.name.split(" ");
  const body = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${rest.join(" ")};${first};;;`,
    `FN:${p.name}`,
    "ORG:Seedrix",
    `TITLE:${p.role}`,
    `EMAIL;TYPE=WORK:${p.email}`,
    `TEL;TYPE=CELL:${p.phone.replace(/\s/g, "")}`,
    "URL:https://www.seedrix.co",
    "END:VCARD",
  ].join("\r\n");
  return URL.createObjectURL(new Blob([body], { type: "text/vcard" }));
}

/** Digital business card. Kept at /sanji and /asan so printed NFC/QR cards keep working. */
export default function Profile({ person }: { person: Person }) {
  const file = person.name.toLowerCase().replace(/\s+/g, "-") + ".vcf";
  return (
    <section className="card-page">
      <div className="vcard">
        <img src="/Logo.png" alt="Seedrix" width={40} height={40} />
        <h1>{person.name}</h1>
        <p className="role">{person.role}, Seedrix</p>
        {person.study && <p className="study">{person.study}</p>}
        <dl>
          <div><dt>Email</dt><dd><a href={`mailto:${person.email}`}>{person.email}</a></dd></div>
          <div><dt>Phone</dt><dd><a href={`tel:${person.phone.replace(/\s/g, "")}`}>{person.phone}</a></dd></div>
          <div><dt>Web</dt><dd><Link to="/">www.seedrix.co</Link></dd></div>
        </dl>
        <div className="btns">
          <a className="btn btn-mint" href={vcard(person)} download={file}>Save contact</a>
          <Link className="btn" to="/contact">Book a call</Link>
        </div>
      </div>
    </section>
  );
}
