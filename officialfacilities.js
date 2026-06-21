import { supabase } from "./supabase.js";


window.loadFacilities = async function() {

    const { data, error } = await supabase
        .from('facilities')
        .select('*');

    if (error) {
        console.error(error);
        return;
    }

    const container = document.getElementById("facilitiesContainer");

    container.innerHTML = "";



    data.forEach((facility, index) => {

        const reverseLayout = index % 2 !== 0;

            const statusClass =
    facility.facilities_status === "Available"
        ? "bg-green-100 text-green-700"
        : facility.facilities_status === "Reserved"
        ? "bg-gray-100 text-gray-700"
        : "bg-orange-100 text-orange-700";

        container.innerHTML += `
        <div class="grid grid-cols-1 md:grid-cols-12 gap-12 items-center mb-20">

            ${
                reverseLayout
                ?
                `
                <div class="md:col-span-5 order-2 md:order-1 space-y-6">

                    <div class="inline-block py-1 px-3 bg-primary-container text-on-primary-container text-[10px] font-bold tracking-widest uppercase rounded">
                        Capacity: ${facility.facilities_capacity}
                    </div>

                    <h3 class="text-4xl font-bold font-headline text-primary tracking-tight">
                        ${facility.facilities_name}
                    </h3>

                    <p class="text-on-surface-variant text-lg leading-relaxed text-justify">
                        ${facility.facilities_description}
                    </p>

                    <div class="inline-block px-3 py-1 rounded-full text-sm font-semibold ${statusClass}">
    ${facility.facilities_status}
</div>

                    <button
                        onclick="openEditModal('${facility.facilities_name}')"
                        class="bg-blue-600 text-white px-4 py-2 rounded">
                        Edit
                    </button>

                </div>

                <div class="md:col-span-7 order-1 md:order-2 bg-surface-container-low rounded-xl overflow-hidden relative group">

                    <img
                        src="${facility.facilities_img_path}"
                        class="w-full h-[500px] object-cover transition-transform duration-700 group-hover:scale-105">

                </div>
                `
                :
                `
                <div class="md:col-span-7 bg-surface-container-low rounded-xl overflow-hidden relative group">

                    <img
                        src="${facility.facilities_img_path}"
                        class="w-full h-[500px] object-cover transition-transform duration-700 group-hover:scale-105">

                </div>

                <div class="md:col-span-5 space-y-6">

                    <div class="inline-block py-1 px-3 bg-primary-container text-on-primary-container text-[10px] font-bold tracking-widest uppercase rounded">
                        Capacity: ${facility.facilities_capacity}
                    </div>

                    <h3 class="text-4xl font-bold font-headline text-primary tracking-tight">
                        ${facility.facilities_name}
                    </h3>

                    <p class="text-on-surface-variant text-lg leading-relaxed text-justify">
                        ${facility.facilities_description}
                    </p>

                    <div class="inline-block px-3 py-1 rounded-full text-sm font-semibold ${statusClass}">
    ${facility.facilities_status}
</div>

                    <button
                        onclick="openEditModal('${facility.facilities_name}')"
                        class="bg-blue-600 text-white px-4 py-2 rounded">
                        Edit
                    </button>

                </div>
                `
            }

        </div>
        `;
    });

};

window.openEditModal = async function(name) {

    const { data, error } = await supabase
        .from("facilities")
        .select("*")
        .eq("facilities_name", name)
        .single();

    if (error) {
        console.error(error);
        return;
    }

    document.getElementById("facilityName").value =
        data.facilities_name;

    document.getElementById("editDescription").value =
        data.facilities_description;

    document.getElementById("editCapacity").value =
        data.facilities_capacity;

    document.getElementById("editStatus").value =
        data.facilities_status;


    document.getElementById("editModal")
        .classList.remove("hidden");
};


window.closeModal = function() {

    document.getElementById("editModal")
        .classList.add("hidden");

};

window.saveFacility = async function() {

    const name =
        document.getElementById("facilityName").value;

    const description =
        document.getElementById("editDescription").value;

    const capacity =
        parseInt(document.getElementById("editCapacity").value);

    const status =
        document.getElementById("editStatus").value;

    let updateData = {
        facilities_description: description,
        facilities_capacity: capacity,
        facilities_status: status
    };

    const imageFile =
        document.getElementById("editImage").files[0];

    if (imageFile) {

        const fileName =
            `${Date.now()}-${imageFile.name}`;

        const { error: uploadError } =
            await supabase.storage
                .from("facilities")
                .upload(fileName, imageFile);

        if (uploadError) {
            alert(uploadError.message);
            return;
        }

        const { data } =
            supabase.storage
                .from("facilities")
                .getPublicUrl(fileName);

        updateData.facilities_img_path =
            data.publicUrl;
    }

    const { error } = await supabase
        .from("facilities")
        .update(updateData)
        .eq("facilities_name", name);

    if (error) {
        alert(error.message);
        return;
    }

    alert("Facility updated successfully!");

    closeModal();

    loadFacilities();
};

loadFacilities();