import { IconType } from "react-icons/lib";
import { AiFillYoutube } from "react-icons/ai";
import { FaFacebookSquare, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { MdOutlineAlternateEmail } from "react-icons/md";
import siteConfigJson from "@features/site-config/data/cms-json/site-config.json";

export interface ContactLocation {
  id: string;
  label: string;
  tag: string;
  address: string;
  mapURL: string;
  directMapURL: string;
  accent: string;
  bg: string;
  text: string;
  border: string;
}

export interface SocialLink {
  name: string;
  url: string;
  icon: IconType;
  description: string;
  color: string;
}

const ICON_MAP: Record<string, IconType> = {
  FaInstagram,
  AiFillYoutube,
  FaFacebookSquare,
  FaWhatsapp,
  MdOutlineAlternateEmail,
};

const rawContact = siteConfigJson.en.contact;

export const CONTACT_INFO = {
  hospitalName: rawContact.hospitalName,
  email: rawContact.email,
  phoneNumbers: rawContact.phoneNumbers,
  whatsapp: rawContact.whatsapp,
  socialUrls: rawContact.socialUrls,
  locations: rawContact.locations as ContactLocation[],
};

export const SOCIAL_LINKS: SocialLink[] = rawContact.socialLinks.map((item) => ({
  name: item.name,
  url: item.url,
  icon: ICON_MAP[item.iconKey] || MdOutlineAlternateEmail,
  description: item.description,
  color: item.color,
}));
