"""CMS URL configuration."""

from django.urls import path

from . import views

urlpatterns = [
    path("articles/", views.ArticleListView.as_view(), name="article-list"),
    path("articles/<slug:slug>/", views.ArticleDetailView.as_view(), name="article-detail"),
    path("faqs/", views.FAQListView.as_view(), name="faq-list"),
    path("testimonials/", views.TestimonialListView.as_view(), name="testimonial-list"),
    path("pages/<slug:slug>/", views.StaticPageDetailView.as_view(), name="page-detail"),
]
