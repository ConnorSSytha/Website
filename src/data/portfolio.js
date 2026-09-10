import butterPawsLogo from "../assets/butter-paws-logo.png";
import uciLogo from "../assets/uc-irvine.svg";
import prism from "../assets/prism-logo-svg.svg";
import sccwrp from "../assets/sccwrp-logo.png";
import sms from "../assets/sms_logo.webp";
import butterPawsImage from "../assets/butter-paws-grooming.jpg";
export const technologies = [
  "Cisco Switches & Routers",
  "Microsoft Azure",
  "Microsoft 365",
  "Microsoft AD",
  "Microsoft Entra",
  "Windows Server",
  "Debian Linux",
  "Proxmox VE",
  "PowerShell",
  "Python",
  "Jira",
  "VLANs & Routing",
  "DNS / DHCP",
  "TCP/IP Networking",
  "Virtualization",
  "Identity & Access",
];
export const experience = [
  {
    company: "Butter Paws Pet Salon",
    role: "Head of Technology & Digital Strategy",
    location: "Huntington Beach, California",
    logo: butterPawsLogo,
    alt: "Butter Paws Pet Salon",
    logoClass: "company-logo--butter-paws",
    responsibilities: [
      "Architect and develop the React/Vite web platform, with a focus on performance, accessibility and scalability.",
      "Build serverless APIs and integrations for authentication, forms, business communications and external platforms.",
      "Oversee Microsoft 365, Linux, virtualization, databases, networking and cloud infrastructure.",
      "Implement secrets management, bot protection, input validation, access controls and privacy-conscious data handling.",
      "Lead technical SEO and analytics to understand customer journeys, engagement and conversion opportunities.",
      "Own technology decisions from requirements and architecture through testing, deployment and optimization, balancing security, maintainability, cost and business needs.",
    ],
  },
  {
    company: "Southern California Coastal Water Research Project",
    role: "Information Technology Support",
    logo: sccwrp,
    alt: "SCCWRP",
    description:
      "Providing IT support at a research institution, covering information security, virtualization, and a broad range of technical support responsibilities in Costa Mesa.",
  },
  {
    company: "SMS Datacenter",
    role: "Datacenter Operations",
    logo: sms,
    alt: "SMS Datacenter",
    description:
      "Supported datacenter operations and client services, gaining hands-on experience with physical infrastructure and enterprise-scale systems.",
  },
  {
    company: "Prism Software",
    role: "Software Quality Assurance",
    logo: prism,
    alt: "Prism Software",
    description:
      "Performed quality assurance across software products, working with bug tracking tools including Jira and developing a strong eye for detail in technical environments.",
  },
];
export const projects = [
  {
    slug: "butter-paws",
    name: "Butter Paws",
    subtitle: "Brand & Digital Experience Redesign",
    category: "Website · Brand · Systems · Operations",
    description:
      "Redesigned the digital experience and supporting business systems for a family-run pet grooming salon in Huntington Beach.",
    image: butterPawsImage,
    alt: "A groomed poodle wearing a bow tie on the yellow sofa, from the Butter Paws website",
    caption: "Grooming imagery from Butter Paws Pet Salon",
    linkLabel: "View Case Study",
  },
];
export const socialLinks = [
  { label: "Email", href: "mailto:Csythaa@gmail.com" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/connorsytha" },
  { label: "GitHub", href: "https://github.com/connorsytha" },
];

export const education = {
  institution: "University of California, Irvine",
  programs: [
    "Bachelor of Arts in Education Sciences",
    "Digital Information Systems Minor",
  ],
  logo: uciLogo,
};
