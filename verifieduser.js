import { supabase } from "./supabase.js";

// COUNT ELEMENT
const residentCount =
    document.getElementById("resident_count");

// FETCH RESIDENT COUNT
async function loadResidentCount() {

    const { count, error } =
        await supabase
            .from("users")
            .select("*", {
                count: "exact",
                head: true
            });

    if (error) {

        console.error(error);
        return;
    }

    residentCount.textContent = count;
}

// RUN
loadResidentCount();