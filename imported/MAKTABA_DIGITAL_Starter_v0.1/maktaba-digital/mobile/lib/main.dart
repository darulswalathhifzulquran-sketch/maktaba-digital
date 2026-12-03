import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:8000/api/v1');
void main() => runApp(const MaktabaApp());
class MaktabaApp extends StatelessWidget {
  const MaktabaApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'Maktaba Digital', debugShowCheckedModeBanner: false,
    theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF0F594C)), useMaterial3: true, scaffoldBackgroundColor: const Color(0xFFF7F4EB)),
    home: const LibraryScreen(),
  );
}
class LibraryScreen extends StatefulWidget {
  const LibraryScreen({super.key});
  @override
  State<LibraryScreen> createState() => _LibraryScreenState();
}
class _LibraryScreenState extends State<LibraryScreen> {
  late Future<List<dynamic>> books;
  final search = TextEditingController();
  @override void initState(){super.initState();books=loadBooks();}
  Future<List<dynamic>> loadBooks() async {
    final response=await http.get(Uri.parse('$apiUrl/books/')).timeout(const Duration(seconds: 10));
    if(response.statusCode!=200) throw Exception('Server unavailable (${response.statusCode})');
    return (jsonDecode(utf8.decode(response.bodyBytes))['results'] as List<dynamic>);
  }
  @override void dispose(){search.dispose();super.dispose();}
  @override Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('المكتبة الرقمية', textDirection: TextDirection.rtl),backgroundColor: const Color(0xFF0F594C),foregroundColor: Colors.white),
    body: Column(children:[
      Container(padding: const EdgeInsets.all(20),width: double.infinity,decoration: const BoxDecoration(color: Color(0xFF0F594C)),child: const Column(crossAxisAlignment: CrossAxisAlignment.start,children:[Text('Explore Islamic Knowledge',style: TextStyle(color: Colors.white,fontSize: 22,fontWeight: FontWeight.bold)),SizedBox(height:8),Text('Verified Arabic texts and scholarly references',style: TextStyle(color: Color(0xFFD2E6DF)))])),
      Expanded(child:FutureBuilder<List<dynamic>>(future: books,builder:(context,snapshot){
        if(snapshot.connectionState!=ConnectionState.done)return const Center(child:CircularProgressIndicator());
        if(snapshot.hasError)return Center(child:Text('Connection error: ${snapshot.error}'));
        final records=snapshot.data??[];
        if(records.isEmpty)return const Center(child:Text('No approved books published yet.'));
        return ListView.builder(itemCount: records.length,itemBuilder:(context,i){final b=records[i] as Map<String,dynamic>;return Card(margin:const EdgeInsets.symmetric(horizontal:12,vertical:6),child:ListTile(leading:const Icon(Icons.menu_book,color:Color(0xFF0F594C)),title:Text('${b['title_ar']}',textDirection:TextDirection.rtl),subtitle:Text('${(b['author'] as Map)['name_ar']}',textDirection:TextDirection.rtl),onTap:()=>Navigator.push(context,MaterialPageRoute(builder:(_)=>ReaderScreen(slug:b['slug'] as String,title:b['title_ar'] as String))));});
      }))
    ]),
  );
}
class ReaderScreen extends StatefulWidget {
  final String slug,title;
  const ReaderScreen({required this.slug,required this.title,super.key});
  @override State<ReaderScreen> createState()=>_ReaderScreenState();
}
class _ReaderScreenState extends State<ReaderScreen>{
 int current=1;
 Future<Map<String,dynamic>> getPage() async {
  final uri=Uri.parse('$apiUrl/books/${Uri.encodeComponent(widget.slug)}/pages/?page=$current');
  final r=await http.get(uri).timeout(const Duration(seconds:10));
  if(r.statusCode!=200)throw Exception('Could not fetch page');
  return jsonDecode(utf8.decode(r.bodyBytes)) as Map<String,dynamic>;
 }
 @override Widget build(BuildContext context)=>Scaffold(
  appBar: AppBar(title:Text(widget.title,textDirection:TextDirection.rtl)),
  body:FutureBuilder<Map<String,dynamic>>(future:getPage(),builder:(context,snapshot){
   if(!snapshot.hasData)return Center(child:Text(snapshot.hasError?'Failed to load text':'Loading…'));
   final data=snapshot.data!;final list=data['results'] as List;final page=list.isNotEmpty?list.first as Map<String,dynamic>:null;
   return Column(children:[Expanded(child:SingleChildScrollView(padding:const EdgeInsets.all(24),child:Text(page?['text_ar']??'No page available',textDirection:TextDirection.rtl,textAlign:TextAlign.justify,style:const TextStyle(fontSize:26,height:2.2)))),Row(mainAxisAlignment:MainAxisAlignment.spaceEvenly,children:[TextButton(onPressed:current>1?()=>setState(()=>current--):null,child:const Text('Previous')),Text('${page?['number']??current}'),TextButton(onPressed:data['next']!=null?()=>setState(()=>current++):null,child:const Text('Next'))])]);
  }),
 );
}
