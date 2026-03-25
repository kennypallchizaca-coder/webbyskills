import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { HeroComponent } from './components/hero/hero.component';
import { BrandsComponent } from './components/brands/brands.component';
import { NewArrivalsComponent } from './components/new-arrivals/new-arrivals.component';
import { SaleBannerComponent } from './components/banner-sale/banner-sale.component';
import { YoungsFavouriteComponent } from './components/youngs-favourite/youngs-favourite.component';
import { AppDownloadComponent } from './components/app-download/app-download.component';
import { ProductService, Product } from '../../core/services/product.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    AsyncPipe,
    HeroComponent, 
    BrandsComponent, 
    NewArrivalsComponent, 
    SaleBannerComponent, 
    YoungsFavouriteComponent, 
    AppDownloadComponent
  ],
  templateUrl: './landing.component.html'
})
export class LandingComponent {
  // Skill 09: Using the shared service to fetch Data
  private productService = inject(ProductService);

  readonly newArrivals$ = this.productService.getNewArrivals();
  readonly favouriteProducts$ = this.productService.getYoungsFavourite();
}
