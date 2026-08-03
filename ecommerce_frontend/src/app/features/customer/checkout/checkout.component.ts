import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators, FormGroup } from '@angular/forms';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatDividerModule } from '@angular/material/divider';
import { CurrencyPipe } from '@angular/common';

import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderResponse } from '../../../models/order.model';
import { formatCurrency } from '../../../shared/utils/http.util';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    CurrencyPipe,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatRadioModule,
    MatDividerModule,
  ],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss',
})
export class CheckoutComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly cartService = inject(CartService);
  private readonly orderService = inject(OrderService);
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly notification = inject(NotificationService);
  private readonly router = inject(Router);

  readonly cartItems = this.cartService.cartItems;
  readonly summary = this.cartService.summary;
  readonly placingOrder = signal(false);
  readonly placedOrder = signal<OrderResponse | null>(null);

  formatPrice = formatCurrency;

  readonly addressForm: FormGroup = this.fb.group({
    shippingAddress: ['', Validators.required],
    shippingCity: ['', Validators.required],
    shippingState: ['', Validators.required],
    shippingZipCode: ['', [Validators.required, Validators.pattern(/^\d{6}$|^\d{5}(-\d{4})?$/)]],
    shippingCountry: ['India', Validators.required],
  });

  readonly paymentForm: FormGroup = this.fb.group({
    paymentMethod: ['CARD', Validators.required],
    cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
    expiry: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
    cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
  });

  ngOnInit(): void {
    if (this.cartItems().length === 0) {
      this.router.navigate(['/cart']);
      return;
    }
    this.prefetchUserAddress();
  }

  private prefetchUserAddress(): void {
    const userId = this.authService.userId();
    if (userId) {
      this.userService.getUserById(userId).subscribe({
        next: (user) => {
          this.addressForm.patchValue({
            shippingAddress: user.address || '',
            shippingCity: user.city || '',
            shippingState: user.state || '',
            shippingZipCode: user.zipCode || '',
            shippingCountry: user.country || 'India',
          });
        },
        error: () => {},
      });
    }
  }

  placeOrder(): void {
    if (this.addressForm.invalid || this.placingOrder()) return;

    const userId = this.authService.userId();
    if (!userId) {
      this.notification.error('Session expired. Please sign in.');
      this.router.navigate(['/auth/login']);
      return;
    }

    this.placingOrder.set(true);

    const addr = this.addressForm.value;
    const request = {
      userId,
      items: this.cartItems().map((i) => ({ productId: i.productId, quantity: i.quantity })),
      shippingAddress: addr.shippingAddress,
      shippingCity: addr.shippingCity,
      shippingState: addr.shippingState,
      shippingZipCode: addr.shippingZipCode,
      shippingCountry: addr.shippingCountry,
    };

    this.orderService.placeOrder(request).subscribe({
      next: (order) => {
        this.placedOrder.set(order);
        this.cartService.clearCart();
        this.placingOrder.set(false);
        this.notification.success('Order placed successfully!');
      },
      error: (err) => {
        this.placingOrder.set(false);
        this.notification.error(err.error?.message || 'Failed to place order. Please try again.');
      },
    });
  }
}
