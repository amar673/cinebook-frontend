
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { TheatreService, Theatre } from '../../../core/services/theatre';
import { ActivatedRoute, Router } from '@angular/router';
@Component({
  selector: 'app-theatre-list',
  standalone: true,
  imports: [],
  templateUrl: './theatre-list.html',
  styleUrl: './theatre-list.css'
})
export class TheatreList implements OnInit {

  theatres: Theatre[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private theatreService: TheatreService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadTheatres();
  }
selectTheatre(theatre: Theatre): void {
  const movieId = Number(this.route.snapshot.paramMap.get('id'));

  this.router.navigate([
    '/movies',
    movieId,
    'theatres',
    theatre.id,
    'shows'
  ]);
}
  loadTheatres(): void {
    this.loading = true;
    this.errorMessage = '';

    this.theatreService.getAllTheatres().subscribe({
      next: (response) => {
        console.log('Theatres received:', response);

        this.theatres = response;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Unable to load theatres:', error);

        this.errorMessage = 'Unable to load theatres. Please try again.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
