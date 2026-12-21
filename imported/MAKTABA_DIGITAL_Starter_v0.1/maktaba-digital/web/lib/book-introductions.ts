import type {Book} from './api';

type Introduction={text:string;source?:string};
// Introductions describe the work, not the provenance or verification of this uploaded edition.
const introductions:Record<string,Introduction>={
 'pdf-ff1c217498d189add0615e1a':{text:'فتح المعين بشرح قرة العين بمهمات الدين كتابٌ في الفقه الشافعي لزين الدين المليباري (رحمه الله). يعرض مسائل الفقه بعبارة موجزة، مستمدًّا مادته من مصنفات المذهب المعتمدة، مع شرح العبارات وتحرير المسائل؛ وهو شرحٌ لمتن قرة العين بمهمات الدين.',source:'https://newvisionpub.com/product/فتح-المعين-بشرح-قرة-العين-بمهمات-الدين/'},
 'pdf-b810594cf3904aa3f553346f':{text:'جمع الجوامع متنٌ في أصول الفقه للإمام تاج الدين السبكي (رحمه الله). جمع فيه خلاصة مباحث هذا العلم من مصنفات كثيرة، مستفيدًا من عمله في شرح منهاج البيضاوي ومختصر ابن الحاجب. وُضع بأسلوب موجز، وعُني العلماء بدراسته وشرحه.',source:'https://alminhaj.com/Xzndpvq'},
 'pdf-1d7559b0e4e9abbd5005c322':{text:'النحو الواضح كتابٌ تعليمي في قواعد اللغة العربية لعلي الجارم ومصطفى أمين (رحمهما الله). يعرض موضوعات النحو من خلال الأمثلة والشرح والقواعد والتمرينات، فتنتقل الدراسة من تركيب الجملة وأقسام الكلمة إلى مباحث الإعراب والتراكيب النحوية.',source:'https://arabic-books.amuslim.org/النحو والصرف/Web/10018/001.htm'},
 'pdf-9dc6c500f12428b529036418':{text:'الجزء الأول الابتدائي من النحو الواضح لعلي الجارم ومصطفى أمين (رحمهما الله)، يقدّم مبادئ النحو بأسلوب تدريجي مع الأمثلة والتمرينات. يتناول الجملة المفيدة وأقسام الكلمة والأفعال والفاعل والمفعول به والمبتدأ والخبر، ثم ينتقل إلى عدد من أبواب الإعراب الأساسية.',source:'https://arabic-books.amuslim.org/النحو والصرف/Web/10018/001.htm'},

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
