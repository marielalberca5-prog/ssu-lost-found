function showNotification(message,type){

    const notification =
    document.createElement("div");

    notification.className =
    `notification ${type}`;

    notification.innerText =
    message;

    document.body.appendChild(
        notification
    );

    setTimeout(()=>{

        notification.remove();

    },3000);

}

const API_URL =
"https://ssu-lost-found-1.onrender.com";

async function submitReport(){

    const itemName =
    document.getElementById(
    "itemName"
    ).value.trim();

    const description =
    document.getElementById(
    "description"
    ).value.trim();

    const location =
    document.getElementById(
    "location"
    ).value.trim();

    const category =
    document.getElementById(
    "category"
    ).value;

    const reportDate =
document.getElementById(
"reportDate"
).value;

const reportTime =
document.getElementById(
"reportTime"
).value;

    const image =
    document.getElementById(
    "image"
    ).files[0];

/* VALIDATION */

if(

itemName === "" ||

description === "" ||

location === "" ||

reportDate === "" ||

reportTime === ""

){

    showNotification(
    "Please complete all required fields.",
    "error"
    );

    return;

}

    const formData =
    new FormData();

    formData.append(
    "itemName",
    itemName
    );

    formData.append(
    "description",
    description
    );

    formData.append(
    "location",
    location
    );

    formData.append(
    "category",
    category
    );

    formData.append(
"reportDate",
reportDate
);

formData.append(
"reportTime",
reportTime
);

    /* IMAGE OPTIONAL */

    if(image){

        formData.append(
        "image",
        image
        );

    }

    try{

        const response =
        await fetch(
        `${API_URL}/report`,
        {

            method:"POST",

            body:formData

        });

        const data =
        await response.text();

        if(response.ok){

            showNotification(
            "Report submitted successfully!",
            "success"
            );

            document.getElementById(
            "itemName"
            ).value = "";

            document.getElementById(
            "description"
            ).value = "";

            document.getElementById(
            "location"
            ).value = "";

            document.getElementById(
            "image"
            ).value = "";

        }

        else{

            showNotification(
            data,
            "error"
            );

        }

    }

    catch(error){

        console.log(error);

        showNotification(
        "Server connection failed.",
        "error"
        );

    }

}

async function loadReports(){

    try{

        const response =
        await fetch(`${API_URL}/reports`);

        const reports =
        await response.json();

        const reportsDiv =
        document.getElementById("reports");

        if(!reportsDiv) return;

        reportsDiv.innerHTML = "";

        const params =
        new URLSearchParams(window.location.search);

        const search =
        params.get("search");

        let filteredReports = reports;

        if(search){

            filteredReports =
            reports.filter(report =>

                report.itemName
                .toLowerCase()

                .includes(
                    search.toLowerCase()
                )

            );

        }

        const message =
        document.getElementById(
            "searchResultMessage"
        );

        if(search && filteredReports.length === 0){

            message.innerHTML =
            "Item not found.";

        }

        else if(search){

            message.innerHTML =
            `Search results for "${search}"`;

        }

        filteredReports.forEach(report=>{

            reportsDiv.innerHTML += `

            <div class="card">

                <img src="
                ${API_URL}/uploads/${report.image}
                ">

                <h3>
                    ${report.itemName}
                </h3>

                <p>
                    ${report.description}
                </p>

                <p>
                    <strong>Location:</strong>
                    ${report.location}
                </p>

                <p>
                    <strong>Status:</strong>
                    ${report.status}
                </p>

                <p>

<strong>Date:</strong>

${report.reportDate}

</p>

<p>

<strong>Time:</strong>

${report.reportTime}

</p>

                ${
                    report.category === "Lost"

                    ?

                    `<button onclick="
                    markAsFound(
                    '${report._id}'
                    )">

                    Found It!

                    </button>`

                    :

                    ""

                }

            </div>

            `;

        });

    }

    catch(error){

        console.log(error);

    }

}

loadReports();

function goToLostPage(){

    const searchValue =

    document.getElementById(
        "homeSearch"
    ).value;

    window.location.href =
    `lost.html?search=${searchValue}`;

}

async function filterItems(category){

    const response =
    await fetch(`${API_URL}/reports`);

    const reports =
    await response.json();

    const reportsDiv =
    document.getElementById("reports");

    reportsDiv.innerHTML = "";

    const filteredReports =

    reports.filter(report =>

        report.category === category

    );

    filteredReports.forEach(report=>{

        reportsDiv.innerHTML += `

        <div class="card">

            ${
                report.image

                ?

                `<img src=
                "${API_URL}/uploads/${report.image}">
                `

                :

                ""

            }

            <h3>
                ${report.itemName}
            </h3>

            <p>
                ${report.description}
            </p>

            <p>
                <strong>Location:</strong>
                ${report.location}
            </p>

            <p>
    <p>
    <strong>Status:</strong>
    ${report.status}
</p>

<p>
    <strong>Date:</strong>
    ${report.reportDate}
</p>
<p>
    <strong>Time:</strong>
    ${report.reportTime}
</p>

${
    category === "Lost"
    ?
    `<button onclick=
    "markAsFound(
    '${report._id}'
    )">
    Found It!
    </button>`
    :
    ""
}
        </div>

        `;

    });

}

async function markAsFound(id){

    await fetch(

        `${API_URL}/found/${id}`,

        {

            method:"PUT"

        }

    );

    loadReports();

}

async function searchItems(){

    const searchValue =

    document.getElementById(
        "lostSearch"
    ).value.toLowerCase();

    const response =
    await fetch(`${API_URL}/reports`);

    const reports =
    await response.json();

    const reportsDiv =
    document.getElementById("reports");

    const message =
    document.getElementById(
        "searchResultMessage"
    );

    reportsDiv.innerHTML = "";

    const filteredReports =

    reports.filter(report =>

        report.itemName
        .toLowerCase()

        .includes(searchValue)

    );

    if(filteredReports.length === 0){

        message.innerHTML =
        "Item not found.";

        return;

    }

    message.innerHTML =
    `Results for "${searchValue}"`;

    filteredReports.forEach(report=>{

        reportsDiv.innerHTML += `

        <div class="card">

            <img src="
            ${API_URL}/uploads/${report.image}
            ">

            <h3>
                ${report.itemName}
            </h3>

            <p>
                ${report.description}
            </p>

            <p>
                <strong>Location:</strong>
                ${report.location}
            </p>

           <p>
    <p>
    <strong>Status:</strong>
    ${report.status}
</p>

<!-- ADD THESE 3 LINES -->
<p>
    <strong>Date:</strong>
    ${report.reportDate}
</p>
<p>
    <strong>Time:</strong>
    ${report.reportTime}
</p>
        </div>

        `;

    });

}

if(document.getElementById("lostBtn")){

    filterItems("Lost");

}