import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { LacresPage } from './lacres.page';

const routes: Routes = [
  {
    path: '',
    component: LacresPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LacresPageRoutingModule {}
