import type {Book} from './api';

type Introduction={text:string;source?:string};
// Introductions describe the work, not the provenance or verification of this uploaded edition.
const introductions:Record<string,Introduction>={
 'pdf-422705a8631989564398df86':{text:'أنوار التنزيل وأسرار التأويل تفسيرٌ للقاضي البيضاوي (رحمه الله)، يبيّن معاني الآيات بأسلوب موجز، مع عناية باللغة العربية والنحو والبلاغة. ويتناول القراءات وبعض المسائل الفقهية عند آيات الأحكام؛ لذلك يجمع بين تفسير المعنى ودراسة أساليب القرآن الكريم.',source:'https://arabic-books.amuslim.org/التفاسير/Web/23588/001.htm'},
 'pdf-6f43ebfb4574b65798138903':{text:'منهاج الطالبين وعمدة المفتين متنٌ في الفقه الشافعي للإمام النووي (رحمه الله)، اختصر فيه كتاب المحرر للإمام الرافعي (رحمه الله)، وأضاف إليه مسائل وتحريرات. يعرض مسائل المذهب وأقواله بعبارة موجزة، ويبيّن في مقدمته المصطلحات التي يستعملها في الترجيح بين الأقوال.',source:'https://alminhaj.com/منهاج-الطالبين/p810035056'},
 'pdf-0bdf0a687c6079e34765e359':{text:'مشكاة المصابيح كتابٌ في الحديث للخطيب التبريزي (رحمه الله)، بُني على مصابيح السنة للإمام البغوي (رحمه الله)، مع استكمال عزو الأحاديث إلى رواتها ومصادرها. رُتّبت أحاديثه على الكتب والأبواب، فتضم موضوعات العقيدة والعبادات والمعاملات والآداب، مع تقسيم الأبواب غالبًا إلى ثلاثة فصول.',source:'https://islamhouse.com/ar/books/172207/'},
};
export function bookIntroduction(book:Book):Introduction{
 if(introductions[book.slug])return introductions[book.slug];
 // A meaningful editorial description supplied by the catalogue takes precedence over a generated catalogue summary.
 if(book.description&&!/^نسخة PDF من مجموعة المستخدم/.test(book.description))return {text:book.description};
 const subjects=book.categories.filter(c=>c.parent).map(c=>c.name_ar);
 const categories=(subjects.length?subjects:book.categories.map(c=>c.name_ar)).join('، ');
 const author=['غير محدد في بيانات النسخة','كلام الله تعالى'].includes(book.author.name_ar)?'':`، للمؤلف ${book.author.name_ar} (رحمه الله)`;
 return {text:`«${book.title_ar}»${author}${categories?`، مدرج في فهرس المكتبة ضمن: ${categories}`:''}. تتيح هذه الصفحة قراءة النسخة المصوّرة بصيغة PDF، وحفظ موضع القراءة والملاحظات والإشارات المرجعية. تُعرض بيانات النسخة وأجزائها أدناه كما وردت في الفهرس.`};
}
