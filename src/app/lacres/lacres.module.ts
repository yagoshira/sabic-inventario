import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { LacresPageRoutingModule } from './lacres-routing.module';

import { LacresPage } from './lacres.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LacresPageRoutingModule
  ],
  declarations: [LacresPage]
})
export class LacresPageModule {}
