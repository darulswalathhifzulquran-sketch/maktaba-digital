import type {MetadataRoute} from 'next';
export default function robots():MetadataRoute.Robots{return {rules:{userAgent:'*',allow:'/',disallow:['/api/','/my-library','/pdf-reader']},sitemap:'https://maktaba-digital.onrender.com/sitemap.xml'};}
