---
layout: page
title: Blog
permalink: /blog/
nav: blog
show_title: true
---

<ul class="blog-list blog-list--cards">
{% for post in site.posts %}
  <li>
    <article class="blog-list-card">
      <a class="blog-list-card__link" href="{{ post.url | relative_url }}">
        {% if post.thumb %}
        <img class="blog-list-card__thumb" src="{{ post.thumb | relative_url }}" alt="" width="320" height="200" loading="lazy" decoding="async">
        {% endif %}
        <div class="blog-list-card__body">
          <h2>{{ post.title }}</h2>
          <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%B %-d, %Y" }}</time>
          {% if post.description %}<p>{{ post.description }}</p>{% endif %}
        </div>
      </a>
    </article>
  </li>
{% endfor %}
</ul>