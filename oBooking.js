import { supabase } from "./supabase.js";

const calendarGrid = document.getElementById("calendarGrid");

const monthTitle = document.getElementById("monthTitle");

const prevMonthBtn =
  document.getElementById("prevMonth");

const nextMonthBtn =
  document.getElementById("nextMonth");

/*
  SAMPLE EVENTS
*/
let bookings = {};

async function loadBookings() {

  const { data, error } = await supabase
    .from("bookings")
    .select(`
      *,
      facilities(name)
    `);

  if(error){
    console.error(error);
    return;
  }

  bookings = {};

  data.forEach(booking => {

    if(!bookings[booking.date]){
      bookings[booking.date] = [];
    }

    bookings[booking.date].push({
      id: booking.id,
      facility: booking.facilities?.name || "Facility",
      status: booking.status,
      time_start: booking.time_start,
      time_end: booking.time_end
    });

  });

  renderCalendar(currentYear, currentMonth);
}



/*
  GMT+8 DATE
*/
function getPHDate() {

  const now = new Date();

  return new Date(
    now.toLocaleString("en-US", {
      timeZone: "Asia/Manila"
    })
  );
}

const today = getPHDate();

let currentMonth = today.getMonth();
let currentYear = today.getFullYear();

/*
  MONTH NAMES
*/
const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];

/*
  RENDER CALENDAR
*/
function renderCalendar(year, month) {

  /*
    SMOOTH ANIMATION
  */
  calendarGrid.classList.add(
    "opacity-0",
    "translate-y-2"
  );

  setTimeout(() => {

    calendarGrid.innerHTML = "";

    /*
      UPDATE TITLE
    */
    monthTitle.textContent =
      `${monthNames[month]} ${year}`;

    const firstDay =
      new Date(year, month, 1);

    const lastDay =
      new Date(year, month + 1, 0);

    const startingDay =
      firstDay.getDay();

    const totalDays =
      lastDay.getDate();

    /*
      PREVIOUS MONTH CELLS
    */
    const prevMonthLastDay =
      new Date(year, month, 0).getDate();

    for(let i = startingDay - 1; i >= 0; i--) {

      const div =
        document.createElement("div");

      div.className =
        "calendar-day other-month";

        

      div.innerHTML = `
        <span class="calendar-number">
          ${prevMonthLastDay - i}
        </span>
      `;

      calendarGrid.appendChild(div);
    }

    /*
      CURRENT MONTH
    */
    for(let day = 1; day <= totalDays; day++) {

      const div =
        document.createElement("div");

      const dateKey =
        `${year}-${String(month + 1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;

      const dayEvents =
bookings[dateKey] || [];

      const isToday =
        today.getFullYear() === year &&
        today.getMonth() === month &&
        today.getDate() === day;

        let dotColor = "#3b82f6";

if(dayEvents.some(x => x.status === "approved")){
  dotColor = "#10b981";
}
else if(dayEvents.some(x => x.status === "pending")){
  dotColor = "#f59e0b";
}
else if(dayEvents.some(x => x.status === "declined")){
  dotColor = "#ef4444";
}

      div.className = `
        calendar-day
        ${isToday ? "today" : ""}
      `;

      let tooltipContent = "";

if(dayEvents.length > 0){

  tooltipContent = `
    <div>
      ${dayEvents.length} Booking(s)
    </div>
  `;

} else {

  tooltipContent = `
    <div>Available</div>
  `;
}

      div.innerHTML = `
        <span class="calendar-number">
          ${day}
        </span>

        ${
  dayEvents.length > 0
  ? `
    <div
      class="event-dot"
      style="background:${dotColor}"
    ></div>
  `
  : ``
}

        <div class="tooltip">
          ${tooltipContent}
        </div>
      `;

      calendarGrid.appendChild(div);
    }

    /*
      NEXT MONTH FILLERS
    */
    const totalCells =
      startingDay + totalDays;

const totalGridCells =
  Math.ceil(totalCells / 7) * 7;

const remaining =
  totalGridCells - totalCells;

    for(let i = 1; i <= remaining; i++){

      const div =
        document.createElement("div");

      div.className =
        "calendar-day other-month";

      div.innerHTML = `
        <span class="calendar-number">
          ${i}
        </span>
      `;

      calendarGrid.appendChild(div);
    }

    /*
      FADE IN
    */
    calendarGrid.classList.remove(
      "opacity-0",
      "translate-y-2"
    );

  }, 150);
}

/*
  PREVIOUS MONTH
*/
prevMonthBtn.addEventListener(
  "click",
  () => {

    currentMonth--;

    if(currentMonth < 0){

      currentMonth = 11;
      currentYear--;
    }

    renderCalendar(
      currentYear,
      currentMonth
    );
  }
);

/*
  NEXT MONTH
*/
nextMonthBtn.addEventListener(
  "click",
  () => {

    currentMonth++;

    if(currentMonth > 11){

      currentMonth = 0;
      currentYear++;
    }

    renderCalendar(
      currentYear,
      currentMonth
    );
  }
);

/*
  INITIAL RENDER
*/
renderCalendar(
  currentYear,
  currentMonth
);




async function renderBookingsTable() {

  const tbody =
    document.getElementById(
      "bookingsTableBody"
    );

  const { data, error } =
    await supabase
      .from("bookings")
      .select(`
        *,
        profiles(full_name),
        facilities(name)
      `)
      .order("created_at", {
        ascending:false
      });

  if(error){
    console.error(error);
    return;
  }

  tbody.innerHTML = "";

  data.forEach(booking => {

    tbody.innerHTML += `
      <tr>

        <td class="px-6 py-5">
          ${booking.profiles?.full_name || "Unknown"}
        </td>

        <td class="px-6 py-5">
          ${booking.facilities?.name || "Facility"}
        </td>

        <td class="px-6 py-5">
          ${booking.date}<br>
          ${booking.time_start}
          -
          ${booking.time_end}
        </td>

        <td class="px-6 py-5">
          ${booking.status}
        </td>

        <td class="px-6 py-5 text-right">

          <button
            onclick="approveBooking(${booking.id})"
            class="approve-btn">

            Approve

          </button>

          <button
            onclick="declineBooking(${booking.id})"
            class="decline-btn">

            Decline

          </button>

        </td>

      </tr>
    `;
  });

}

async function approveBooking(id){

  const { data: booking } =
    await supabase
      .from("bookings")
      .select("*")
      .eq("id", id)
      .single();

  if(!booking) return;

  const equipment =
    booking.equipment || [];

  for(const item of equipment){

    const { data: asset } =
      await supabase
        .from("assets")
        .select("available_stock")
        .eq("id", item.asset_id)
        .single();

    if(!asset) continue;

    await supabase
      .from("assets")
      .update({
        available_stock:
          asset.available_stock -
          item.quantity
      })
      .eq("id", item.asset_id);

  }
    await supabase
.from("bookings")
.update({
  status: "approved",
  approved_at: new Date(),
  approved_by: null
})
.eq("id", id);

  await loadBookings();
  await renderBookingsTable();
}

async function declineBooking(id){

    await supabase
.from("bookings")
.update({
  status: "declined",
  declined_at: new Date(),
  declined_by: null,
  remarks: "Facility unavailable"
})
.eq("id", id);

  await loadBookings();
  await renderBookingsTable();
}

