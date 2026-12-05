export interface Certificate {
  id: string;
  short: string;
  title: string;
  issuer: string;
  desc: string;
  file: string;
}

export const certificates: Certificate[] = [
  {
    id: "iso-9001",
    short: "ISO 9001",
    title: "ISO 9001:2015",
    issuer: "Realcert (EIAC accredited)",
    desc: "Quality Management System",
    file: "/certificates/iso-9001.pdf",
  },
  {
    id: "iso-14001",
    short: "ISO 14001",
    title: "ISO 14001:2015",
    issuer: "Realcert (EIAC accredited)",
    desc: "Environmental Management System",
    file: "/certificates/iso-14001.pdf",
  },
  {
    id: "ce-mark",
    short: "CE",
    title: "CE Mark",
    issuer: "PROCert UK",
    desc: "Compliance with Directive 2014/35/EU",
    file: "/certificates/ce-mark.pdf",
  },
  {
    id: "gmp",
    short: "GMP",
    title: "Good Manufacturing Practice",
    issuer: "PROCert UK",
    desc: "GMP compliant manufacturing",
    file: "/certificates/gmp.pdf",
  },
  {
    id: "green-mark",
    short: "Green Mark",
    title: "Green Mark",
    issuer: "PROCert UK",
    desc: "Environment & Development Foundation",
    file: "/certificates/green-mark.pdf",
  },
  {
    id: "iso-22735",
    short: "ISO 22735",
    title: "ISO 22735:2021",
    issuer: "PROCert UK",
    desc: "Certificate of registration",
    file: "/certificates/iso-22735.pdf",
  },
];
