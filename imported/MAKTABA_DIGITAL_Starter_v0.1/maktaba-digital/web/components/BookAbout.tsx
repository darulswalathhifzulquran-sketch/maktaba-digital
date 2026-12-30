"use client";
import {useUI} from './Interface';
import introductions from '@/lib/book-introduction-translations.json';
import type {Book} from '@/lib/api';
const fallback={
 en:(b:Book)=>`“${b.title_en||b.title_ar}” — ${b.author.name_ar}. This catalogue entry provides access to the available PDF edition, its recorded volumes and edition information. The reader supports saved reading positions, notes and bookmarks. Original catalogue notes appear under Edition details.`,
 es:(b:Book)=>`«${b.title_en||b.title_ar}» — ${b.author.name_ar}. Esta ficha permite consultar la edición PDF disponible, sus volúmenes y sus datos editoriales. El lector permite guardar la posición de lectura, notas y marcadores. Las notas originales del catálogo figuran en los detalles de la edición.`,
 fr:(b:Book)=>`« ${b.title_en||b.title_ar} » — ${b.author.name_ar}. Cette notice donne accès à l’édition PDF disponible, à ses volumes et aux données de l’édition. Le lecteur permet d’enregistrer la position de lecture, des notes et des signets. Les notes originales du catalogue figurent dans les détails de l’édition.`,
 ur:(b:Book)=>`«${b.title_ar}» — ${b.author.name_ar}۔ اس اندراج سے دستیاب پی ڈی ایف، درج شدہ جلدوں اور نسخے کی معلومات تک رسائی ملتی ہے۔ ریڈر میں مقامِ مطالعہ، نوٹس اور نشانیاں محفوظ کی جا سکتی ہیں۔ فہرست کی اصل توضیحات نسخے کی تفصیلات میں موجود ہیں۔`,
};
export default function BookAbout({book,intro}:{book:Book;intro:{text:string;source?:string}}){const {language,t}=useUI();const translated=(introductions as Record<string,Partial<Record<string,string>>>)[book.slug]?.[language];const text=language==='ar'?intro.text:translated||fallback[language](book);return <section className="profile-about"><h2>{t('About this kithab')}</h2><p className="book-about-copy" lang={language} dir={['ar','ur'].includes(language)?'rtl':'ltr'}>{text}</p>{language!=='ar'&&<details><summary>{t('Original Arabic introduction')}</summary><p className="book-about-copy" lang="ar" dir="rtl">{intro.text}</p></details>}{intro.source&&<a className="intro-source" href={intro.source} target="_blank" rel="noreferrer">{t('Introduction source')} ↗</a>}</section>;}

export function BookSynopsis({book,intro}:{book:Book;intro:{text:string;source?:string}}){const {language}=useUI();const translated=(introductions as Record<string,Partial<Record<string,string>>>)[book.slug]?.[language];return <p className="editorial-synopsis" lang={language} dir={['ar','ur'].includes(language)?'rtl':'ltr'}>{language==='ar'?intro.text:translated||fallback[language](book)}</p>;}
