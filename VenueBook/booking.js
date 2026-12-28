// VenueBook Booking System

function bookVenue(venueName, price) {
    let bookingDate = prompt("Enter Booking Date (DD/MM/YYYY):");

    if (!bookingDate) {
        alert("Please select a booking date!");
        return;
    }

    let booking = {
        venue: venueName,
        price: price,
        date: bookingDate
    };

    localStorage.setItem(
        "venueBooking",
        JSON.stringify(booking)
    );

    alert(
        "Booking Successful!\n" +
        "Venue: " + venueName +
        "\nPrice: ₹" + price +
        "\nDate: " + bookingDate
    );
}

function showBooking() {
    let booking = JSON.parse(
        localStorage.getItem("venueBooking")
    );

    if (booking) {
        alert(
            "Your Booking:\n" +
            booking.venue +
            "\nDate: " + booking.date +
            "\nPrice: ₹" + booking.price
        );
    } else {
        alert("No booking found!");
    }
}
