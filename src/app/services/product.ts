import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from './api';

export interface Variant {
  variantId: number;
  size: string;
  price: number;
  stockQuantity: number;
}

export interface Product {
  productId: number;
  name: string;
  description: string;
  benefits: string;
  ingredients: string;
  imageUrl: string;
  variants: Variant[];
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  constructor(private api: Api) {}

  getAll(): Observable<Product[]> {
    return this.api.get<Product[]>('/products');
  }

  getById(id: number): Observable<Product> {
    return this.api.get<Product>(`/products/${id}`);
  }
}