from django.contrib import admin
from django.urls import path,include
from rest_framework.routers import DefaultRouter
from library.views import AuthorViewSet,CategoryViewSet,BookViewSet,EditionViewSet,BookmarkViewSet,NoteViewSet,SearchAPIView,HealthAPIView
from library.views import AdminPDFPreviewAPIView
from library.views import PublishedPDFAPIView
router=DefaultRouter()
router.register('authors',AuthorViewSet)
router.register('categories',CategoryViewSet)
router.register('books',BookViewSet)
router.register('editions',EditionViewSet)
router.register('bookmarks',BookmarkViewSet,basename='bookmarks')
router.register('notes',NoteViewSet,basename='notes')

urlpatterns=[path('admin/',admin.site.urls),path('api/v1/',include(router.urls)),path('api/v1/search/',SearchAPIView.as_view()),path('api/v1/health/',HealthAPIView.as_view()),path('api-auth/',include('rest_framework.urls'))]
urlpatterns.append(
    path(
        'api/v1/admin/volumes/<int:volume_id>/pdf/',
        AdminPDFPreviewAPIView.as_view(),
        name='admin-volume-pdf'
    )
)

urlpatterns.append(
    path(
        'api/v1/public/volumes/<int:volume_id>/pdf/',
        PublishedPDFAPIView.as_view(),
        name='published-volume-pdf'
    )
)


from library.pdf_import import PDFImportAPIView
urlpatterns.append(path('api/v1/admin/import-pdf/', PDFImportAPIView.as_view(), name='operator-pdf-import'))

from library.views import CatalogueEnquiryAPIView
urlpatterns.append(path('api/v1/enquiries/',CatalogueEnquiryAPIView.as_view(),name='catalogue-enquiry'))
