import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';

export interface SeoConfig {
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'article' | 'product';
  url?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private document = inject(DOCUMENT);

  // Default SEO Values
  private readonly defaultTitle = 'WebShop - Moda Oversize';
  private readonly defaultDescription = 'Descubre las mejores prendas oversize con estilo único.';
  private readonly defaultImage = 'https://webshop.com/assets/og-default.jpg';
  private readonly siteUrl = 'https://webshop.com';

  setSeo(config: SeoConfig) {
    const title = config.title ? `${config.title} | WebShop` : this.defaultTitle;
    const description = config.description || this.defaultDescription;
    const image = config.image || this.defaultImage;
    const url = config.url ? `${this.siteUrl}${config.url}` : this.siteUrl;
    const type = config.type || 'website';

    // 1. Set Title
    this.titleService.setTitle(title);

    // 2. Set Standard Meta
    this.metaService.updateTag({ name: 'description', content: description });

    // 3. Set Open Graph (Facebook, WhatsApp, LinkedIn)
    this.metaService.updateTag({ property: 'og:title', content: title });
    this.metaService.updateTag({ property: 'og:description', content: description });
    this.metaService.updateTag({ property: 'og:image', content: image });
    this.metaService.updateTag({ property: 'og:url', content: url });
    this.metaService.updateTag({ property: 'og:type', content: type });

    // 4. Set Twitter Cards
    this.metaService.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.metaService.updateTag({ name: 'twitter:title', content: title });
    this.metaService.updateTag({ name: 'twitter:description', content: description });
    this.metaService.updateTag({ name: 'twitter:image', content: image });

    // 5. Canonical URL
    this.setCanonicalUrl(url);
  }

  private setCanonicalUrl(url: string) {
    let link: HTMLLinkElement | null = this.document.querySelector("link[rel='canonical']");
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}