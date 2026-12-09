import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface CountryOption {
  code: string;
  name: string;
}

export interface StateOption {
  name: string;
}

export interface MonthOption {
  value: number;
  label: string;
}

@Injectable({
  providedIn: 'root'
})
export class CheckoutFormService {

  private readonly countries: CountryOption[] = [
    { code: 'IN', name: 'India' },
    { code: 'US', name: 'United States' },
    { code: 'GB', name: 'United Kingdom' },
    { code: 'CA', name: 'Canada' },
    { code: 'AU', name: 'Australia' },
    { code: 'DE', name: 'Germany' }
  ];

  private readonly statesByCountry: Record<string, string[]> = {
    IN: [
      'Andhra Pradesh', 'Delhi', 'Gujarat', 'Karnataka', 'Kerala',
      'Maharashtra', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana',
      'Uttar Pradesh', 'West Bengal'
    ],
    US: [
      'California', 'Florida', 'Georgia', 'Illinois', 'Massachusetts',
      'New Jersey', 'New York', 'North Carolina', 'Texas', 'Washington'
    ],
    GB: [
      'England', 'Northern Ireland', 'Scotland', 'Wales'
    ],
    CA: [
      'Alberta', 'British Columbia', 'Manitoba', 'Ontario', 'Quebec'
    ],
    AU: [
      'Australian Capital Territory', 'New South Wales', 'Queensland',
      'South Australia', 'Victoria', 'Western Australia'
    ],
    DE: [
      'Baden-Württemberg', 'Bavaria', 'Berlin', 'Hamburg',
      'Hesse', 'North Rhine-Westphalia'
    ]
  };

  private readonly monthNames: string[] = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  getCountries(): Observable<CountryOption[]> {
    return of(this.countries);
  }

  getStates(countryCode: string): Observable<StateOption[]> {
    const names = this.statesByCountry[countryCode] || [];
    return of(names.map(name => ({ name })));
  }

  getCreditCardMonths(startMonth: number): Observable<MonthOption[]> {
    const data: MonthOption[] = [];
    for (let month = startMonth; month <= 12; month++) {
      const padded = month < 10 ? `0${month}` : `${month}`;
      data.push({ value: month, label: `${padded} - ${this.monthNames[month - 1]}` });
    }
    return of(data);
  }

  getCreditCardYears(): Observable<number[]> {
    const data: number[] = [];
    const startYear = new Date().getFullYear();
    for (let year = startYear; year <= startYear + 10; year++) {
      data.push(year);
    }
    return of(data);
  }
}
