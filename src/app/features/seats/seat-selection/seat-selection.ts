
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  SeatService,
  ShowSeat
} from '../../../core/services/seat';

import {
  BookingService,
  BookingResponse
} from '../../../core/services/booking';

@Component({
  selector: 'app-seat-selection',
  standalone: true,
  imports: [],
  templateUrl: './seat-selection.html',
  styleUrl: './seat-selection.css'
})
export class SeatSelection implements OnInit {

  seats: ShowSeat[] = [];

  selectedSeats: ShowSeat[] = [];

  showId = 0;

  loading = false;

  bookingLoading = false;

  errorMessage = '';

  bookingError = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private seatService: SeatService,
    private bookingService: BookingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.showId = Number(
      this.route.snapshot.paramMap.get('showId')
    );

    this.loadSeats();

  }

  // Load seats for the selected show
  loadSeats(): void {

    this.loading = true;

    this.errorMessage = '';

    this.seatService.getSeatsByShowId(this.showId).subscribe({

      next: (response: ShowSeat[]) => {

        this.seats = response;

        this.loading = false;

        console.log('Seats received:', response);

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

  // Select or deselect a seat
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

  }

  // Check whether a seat is selected
  isSelected(seat: ShowSeat): boolean {

    return this.selectedSeats.some(
      selected => selected.id === seat.id
    );

  }

  // Calculate total ticket amount
  get totalAmount(): number {

    return this.selectedSeats.reduce(
      (total, seat) => total + seat.price,
      0
    );

  }

  // Create booking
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

    console.log('Booking request:', request);

    this.bookingService.createBooking(request).subscribe({

      next: (response: BookingResponse) => {

        console.log('Booking created:', response);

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
