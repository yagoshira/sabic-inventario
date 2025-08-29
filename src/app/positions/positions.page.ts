import { Component } from '@angular/core';

@Component({
  selector: 'app-positions',
  templateUrl: './positions.page.html',
  styleUrls: ['./positions.page.scss'],
})
export class PositionsPage {
  positions = [
    { id: '1', storageBin: 'C010011000', isEmpty: true },
    { id: '2', storageBin: 'C010012000', isEmpty: false, material: '22022222' },
    { id: '3', storageBin: 'C010013000', isEmpty: false, material: '22067240' },
    { id: '4', storageBin: 'C010014000', isEmpty: true },
    { id: '5', storageBin: 'C010015000', isEmpty: true },
    { id: '6', storageBin: 'N020011000', isEmpty: false, material: '33033333' },
    { id: '7', storageBin: 'N020012000', isEmpty: true },
    { id: '8', storageBin: 'F030011000', isEmpty: false, material: '44044444' },
    { id: '9', storageBin: 'F030012000', isEmpty: true },
  ];

  filteredPositions = [...this.positions];
  searchTerm = '';
  showOnlyEmpty = false;

  filterPositions() {
    this.filteredPositions = this.positions.filter(pos => {
      const matchesSearch = !this.searchTerm || 
        pos.storageBin.includes(this.searchTerm) || 
        (pos.material && pos.material.includes(this.searchTerm));
      
      const matchesEmptyFilter = !this.showOnlyEmpty || pos.isEmpty;
      
      return matchesSearch && matchesEmptyFilter;
    });
  }

  filterEmpty() {
    this.showOnlyEmpty = !this.showOnlyEmpty;
    this.filterPositions();
  }
}