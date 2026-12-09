import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Order } from 'src/app/model/order';
import { OrderItem } from 'src/app/model/order-item';
import { Purchase } from 'src/app/model/purchase';
import { CartService } from 'src/app/services/cart.service';
import { CheckoutService } from 'src/app/services/checkout.service';
import {
  CheckoutFormService,
  CountryOption,
  MonthOption,
  StateOption
} from 'src/app/services/checkout-form.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.css']
})
export class CheckoutComponent implements OnInit {

  checkoutFormGroup: FormGroup;

  totalPrice: number = 0.00;
  totalQuantity: number = 0;

  countries: CountryOption[] = [];
  shippingAddressStates: StateOption[] = [];
  billingAddressStates: StateOption[] = [];

  creditCardMonths: MonthOption[] = [];
  creditCardYears: number[] = [];

  orderTrackingNumber: string = '';
  orderSubmitted: boolean = false;
  isSubmitting: boolean = false;
  submitError: string = '';

  constructor(
    private formBuilder: FormBuilder,
    private checkoutFormService: CheckoutFormService,
    private cartService: CartService,
    private checkoutService: CheckoutService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.reviewCartDetails();

    this.checkoutFormGroup = this.formBuilder.group({
      customer: this.formBuilder.group({
        firstName: ['', [Validators.required, Validators.minLength(2)]],
        lastName: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]]
      }),
      shippingAddress: this.formBuilder.group({
        street: ['', [Validators.required]],
        city: ['', [Validators.required]],
        state: ['', [Validators.required]],
        country: ['', [Validators.required]],
        zipCode: ['', [Validators.required]]
      }),
      billingAddress: this.formBuilder.group({
        street: ['', [Validators.required]],
        city: ['', [Validators.required]],
        state: ['', [Validators.required]],
        country: ['', [Validators.required]],
        zipCode: ['', [Validators.required]]
      }),
      creditCard: this.formBuilder.group({
        cardType: ['Visa', [Validators.required]],
        nameOnCard: ['', [Validators.required]],
        cardNumber: ['', [Validators.required, Validators.pattern('[0-9]{16}')]],
        securityCode: ['', [Validators.required, Validators.pattern('[0-9]{3,4}')]],
        expirationMonth: ['', [Validators.required]],
        expirationYear: ['', [Validators.required]]
      })
    });

    this.checkoutFormService.getCountries().subscribe(data => {
      this.countries = data;
    });

    const startMonth = new Date().getMonth() + 1;
    this.checkoutFormService.getCreditCardMonths(startMonth).subscribe(data => {
      this.creditCardMonths = data;
    });

    this.checkoutFormService.getCreditCardYears().subscribe(data => {
      this.creditCardYears = data;
    });
  }

  reviewCartDetails() {
    this.cartService.totalQuantity.subscribe(
      totalQuantity => this.totalQuantity = totalQuantity
    );
    this.cartService.totalPrice.subscribe(
      totalPrice => this.totalPrice = totalPrice
    );
    this.cartService.computeCartTotals();
  }

  get firstName() { return this.checkoutFormGroup.get('customer.firstName'); }
  get lastName() { return this.checkoutFormGroup.get('customer.lastName'); }
  get email() { return this.checkoutFormGroup.get('customer.email'); }

  get shippingAddressStreet() { return this.checkoutFormGroup.get('shippingAddress.street'); }
  get shippingAddressCity() { return this.checkoutFormGroup.get('shippingAddress.city'); }
  get shippingAddressState() { return this.checkoutFormGroup.get('shippingAddress.state'); }
  get shippingAddressCountry() { return this.checkoutFormGroup.get('shippingAddress.country'); }
  get shippingAddressZipCode() { return this.checkoutFormGroup.get('shippingAddress.zipCode'); }

  get billingAddressStreet() { return this.checkoutFormGroup.get('billingAddress.street'); }
  get billingAddressCity() { return this.checkoutFormGroup.get('billingAddress.city'); }
  get billingAddressState() { return this.checkoutFormGroup.get('billingAddress.state'); }
  get billingAddressCountry() { return this.checkoutFormGroup.get('billingAddress.country'); }
  get billingAddressZipCode() { return this.checkoutFormGroup.get('billingAddress.zipCode'); }

  get creditCardType() { return this.checkoutFormGroup.get('creditCard.cardType'); }
  get creditCardNameOnCard() { return this.checkoutFormGroup.get('creditCard.nameOnCard'); }
  get creditCardNumber() { return this.checkoutFormGroup.get('creditCard.cardNumber'); }
  get creditCardSecurityCode() { return this.checkoutFormGroup.get('creditCard.securityCode'); }
  get creditCardExpirationMonth() { return this.checkoutFormGroup.get('creditCard.expirationMonth'); }
  get creditCardExpirationYear() { return this.checkoutFormGroup.get('creditCard.expirationYear'); }

  getStates(formGroupName: string) {
    const formGroup = this.checkoutFormGroup.get(formGroupName);
    const countryCode = formGroup.value.country;

    this.checkoutFormService.getStates(countryCode).subscribe(data => {
      if (formGroupName === 'shippingAddress') {
        this.shippingAddressStates = data;
      } else {
        this.billingAddressStates = data;
      }
      formGroup.get('state').setValue(data.length > 0 ? data[0].name : '');
    });
  }

  handleMonthsAndYears() {
    const creditCardFormGroup = this.checkoutFormGroup.get('creditCard');
    const currentYear = new Date().getFullYear();
    const selectedYear = Number(creditCardFormGroup.value.expirationYear);

    const startMonth = currentYear === selectedYear ? new Date().getMonth() + 1 : 1;
    this.checkoutFormService.getCreditCardMonths(startMonth).subscribe(data => {
      this.creditCardMonths = data;
      const currentSelected = Number(creditCardFormGroup.value.expirationMonth);
      if (!currentSelected || currentSelected < startMonth) {
        creditCardFormGroup.get('expirationMonth').setValue(data[0].value);
      }
    });
  }

  copyShippingAddressToBillingAddress(event) {
    if (event.target.checked) {
      this.billingAddressStates = [...this.shippingAddressStates];
      this.checkoutFormGroup.controls.billingAddress.setValue(
        this.checkoutFormGroup.controls.shippingAddress.value
      );
    } else {
      this.checkoutFormGroup.controls.billingAddress.reset();
      this.billingAddressStates = [];
    }
  }

  onSubmit() {
    this.submitError = '';

    if (this.checkoutFormGroup.invalid) {
      this.checkoutFormGroup.markAllAsTouched();
      return;
    }

    if (this.cartService.cartItems.length === 0) {
      this.submitError = 'Your cart is empty. Please add at least one product before placing an order.';
      return;
    }

    const order = new Order();
    order.totalPrice = this.totalPrice;
    order.totalQuantity = this.totalQuantity;

    const orderItems: OrderItem[] = this.cartService.cartItems.map(
      cartItem => new OrderItem(cartItem)
    );

    const purchase = new Purchase();
    purchase.customer = this.checkoutFormGroup.controls['customer'].value;
    purchase.shippingAddress = this.checkoutFormGroup.controls['shippingAddress'].value;
    purchase.billingAddress = this.checkoutFormGroup.controls['billingAddress'].value;
    purchase.order = order;
    purchase.orderItems = orderItems;

    this.isSubmitting = true;
    this.checkoutService.placeOrder(purchase).subscribe({
      next: response => {
        this.orderTrackingNumber = response.orderTrackingNumber;
        this.orderSubmitted = true;
        this.isSubmitting = false;
        this.cartService.clearCart();
      },
      error: err => {
        this.isSubmitting = false;
        this.submitError = `Unable to place order (${err.message || 'server error'}). Make sure the Spring Boot backend is running on port 8090.`;
      }
    });
  }

  continueShopping() {
    this.router.navigateByUrl('/products');
  }

}
