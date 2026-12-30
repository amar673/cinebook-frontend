import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import {
  SeatService,
  ShowSeat
} from '../../../core/services/seat';

import {
  BookingService,
  BookingResponse
} from '../../../core/services/booking';

import {
  MovieService,
  Movie
} from '../../../core/services/movie';

interface SeatRow {
  label: string;
  seats: ShowSeat[];
}

@Component({
  selector: 'app-seat-selection',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './seat-selection.html',
  styleUrl: './seat-selection.css'
})
export class SeatSelection implements OnInit {

  seats: ShowSeat[] = [];
  selectedSeats: ShowSeat[] = [];

  movie: Movie | null = null;
  posterImageFailed = false;

  movieId = 0;
  showId = 0;

  loading = false;
  bookingLoading = false;

  errorMessage = '';
  bookingError = '';

  zoomLevel = 1;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private seatService: SeatService,
    private bookingService: BookingService,
    private movieService: MovieService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.movieId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    this.showId = Number(
      this.route.snapshot.paramMap.get('showId')
    );

    if (!this.movieId || !this.showId) {
      this.errorMessage = 'Invalid movie or show selection.';
      return;
    }

    this.loadMovie();
    this.loadSeats();
  }

  loadMovie(): void {
    this.movieService.getMovieById(this.movieId).subscribe({
      next: (response) => {
        this.movie = response;
        this.posterImageFailed = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Unable to load movie:', error);
      }
    });
  }

  onPosterError(): void {
    this.posterImageFailed = true;
  }

  loadSeats(): void {
    this.loading = true;
    this.errorMessage = '';

    this.seatService.getSeatsByShowId(this.showId).subscribe({
      next: (response: ShowSeat[]) => {
        this.seats = response;
        this.selectedSeats = this.selectedSeats.filter(
          selected =>
            response.some(
              seat =>
                seat.id === selected.id &&
                seat.status === 'AVAILABLE'
            )
        );

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Unable to load seats:', error);

        this.errorMessage =
          'Unable to load seats. Please try again.';

        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get seatRows(): SeatRow[] {
    const grouped = new Map<string, ShowSeat[]>();

    for (const seat of this.seats) {
      const rowLabel = seat.seatRow?.toUpperCase() || 'OTHER';

      if (!grouped.has(rowLabel)) {
        grouped.set(rowLabel, []);
      }

      grouped.get(rowLabel)!.push(seat);
    }

    return Array.from(grouped.entries())
      .map(([label, rowSeats]) => ({
        label,
        seats: rowSeats.sort((a, b) => {
          const numberA = Number(
            a.seatNumber.match(/\d+/)?.[0] || 0
          );

          const numberB = Number(
            b.seatNumber.match(/\d+/)?.[0] || 0
          );

          return numberA - numberB;
        })
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  get priceLevels(): number[] {
    return [
      ...new Set(this.seats.map(seat => seat.price))
    ].sort((a, b) => b - a);
  }

  getSeatTier(seat: ShowSeat): string {
    const index = this.priceLevels.indexOf(seat.price);

    if (index === 0) {
      return 'premium';
    }

    if (index === 1) {
      return 'platinum';
    }

    return 'gold';
  }

  getSeatTierLabel(seat: ShowSeat): string {
    const tier = this.getSeatTier(seat);

    if (tier === 'premium') {
      return "Director's Choice";
    }

    if (tier === 'platinum') {
      return 'Platinum';
    }

    return 'Gold';
  }

  get availableSeatsCount(): number {
    return this.seats.filter(
      seat => seat.status === 'AVAILABLE'
    ).length;
  }

  get bookedSeatsCount(): number {
    return this.seats.filter(
      seat => seat.status !== 'AVAILABLE'
    ).length;
  }

  toggleSeat(seat: ShowSeat): void {
    if (
      seat.status !== 'AVAILABLE' ||
      this.bookingLoading
    ) {
      return;
    }

    const alreadySelected = this.selectedSeats.some(
      selected => selected.id === seat.id
    );

    if (alreadySelected) {
      this.selectedSeats = this.selectedSeats.filter(
        selected => selected.id !== seat.id
      );
    } else {
      this.selectedSeats = [
        ...this.selectedSeats,
        seat
      ];
    }

    this.bookingError = '';
  }

  isSelected(seat: ShowSeat): boolean {
    return this.selectedSeats.some(
      selected => selected.id === seat.id
    );
  }

  get totalAmount(): number {
    return this.selectedSeats.reduce(
      (total, seat) => total + seat.price,
      0
    );
  }

  get selectedSeatNames(): string {
    return this.selectedSeats
      .map(seat => seat.seatNumber)
      .join(', ');
  }

  zoomIn(): void {
    this.zoomLevel = Math.min(
      1.4,
      Number((this.zoomLevel + 0.1).toFixed(1))
    );
  }

  zoomOut(): void {
    this.zoomLevel = Math.max(
      0.7,
      Number((this.zoomLevel - 0.1).toFixed(1))
    );
  }

  resetZoom(): void {
    this.zoomLevel = 1;
  }

  createBooking(): void {
    if (
      this.selectedSeats.length === 0 ||
      this.bookingLoading
    ) {
      return;
    }

    this.bookingLoading = true;
    this.bookingError = '';

    const request = {
      showId: this.showId,
      showSeatIds: this.selectedSeats.map(
        seat => seat.id
      )
    };

    this.bookingService.createBooking(request).subscribe({
      next: (response: BookingResponse) => {
        this.bookingLoading = false;

        this.router.navigate(
          ['/booking-confirmation', response.bookingId],
          {
            state: {
              booking: response
            }
          }
        );
      },
      error: (error: any) => {
        console.error('Booking failed:', error);

        this.bookingError =
          error.error?.message ||
          'Unable to create booking. Please try again.';

        this.bookingLoading = false;
        this.selectedSeats = [];

        this.loadSeats();
        this.cdr.detectChanges();
      }
    });
  }
}
