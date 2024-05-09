import { Injectable } from '@angular/core';
import { UserResponse } from '../../models/responses/UserResponse';

@Injectable({
  providedIn: 'root'
})
export class SharedDataService {
  private user: UserResponse
  private unit: String
  constructor() { }

  setUser(user: UserResponse) {
    this.user = user;
  }

  setUnit(unit: String) {
    this.unit = unit;
  }

  getUnit() {
    return this.unit;
  }

  getUser() {
    return this.user;
  }
}
