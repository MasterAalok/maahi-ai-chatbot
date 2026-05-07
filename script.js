const backBtn = document.getElementById("back-btn");

const input = document.getElementById("user-input");

const sendBtn = document.getElementById("send-btn");

const chatBox = document.getElementById("chat-box");

const heroSection =
document.querySelector(".hero-section");

const historyList =
document.getElementById("history-list");

const newChatBtn =
document.getElementById("new-chat-btn");


// LOCAL STORAGE

let allChats =
JSON.parse(localStorage.getItem("allChats")) || [];

let currentChat = [];



/* SEND MESSAGE */

async function sendMessage(){

    const userText = input.value.trim();

    if(userText === ""){
        return;
    }

    // HIDE HERO

    heroSection.style.display = "none";

    backBtn.style.display = "block";


    // USER MESSAGE

    const userMessage =
    document.createElement("div");

    userMessage.classList.add(
        "message",
        "user"
    );

    userMessage.innerHTML =
    `<p>${userText}</p>`;

    chatBox.appendChild(userMessage);


    // CLEAR INPUT

    input.value = "";


    // AUTO SCROLL

    chatBox.scrollTop =
    chatBox.scrollHeight;


    // TYPING EFFECT

    const typingMessage =
    document.createElement("div");

    typingMessage.classList.add(
        "message",
        "ai"
    );

    typingMessage.innerHTML = `

    <div class="typing-dots">
        <span></span>
        <span></span>
        <span></span>
    </div>

    `;

    chatBox.appendChild(typingMessage);

    chatBox.scrollTop =
    chatBox.scrollHeight;


    // WAIT LITTLE

    await new Promise(resolve =>
        setTimeout(resolve,1200)
    );


    // REMOVE TYPING

    typingMessage.remove();


    // GET AI REPLY

    const reply =
    await getBotReply(userText);


    // SAVE CHAT

    currentChat.push({
        sender:"user",
        text:userText
    });

    currentChat.push({
        sender:"ai",
        text:reply
    });


    // AI MESSAGE

    const botMessage =
    document.createElement("div");

    botMessage.classList.add(
        "message",
        "ai"
    );

    chatBox.appendChild(botMessage);

    typeText(botMessage, reply);


    // SAVE HISTORY

    if(currentChat.length === 2){

        const chatData = {
            title:userText,
            messages:[...currentChat]
        };

        allChats.unshift(chatData);

    }

    else{

        allChats[0].messages =
        [...currentChat];

    }


    localStorage.setItem(
        "allChats",
        JSON.stringify(allChats)
    );


    renderHistory();

}



/* AI FUNCTION */

async function getBotReply(message){

    const API_KEY = "AIzaSyClIGB_20m6QT5EgBscUvNMK1aNUUKsFHQ";

    try{

        const response = await fetch(

            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,

            {
                method:"POST",

                headers:{
                    "Content-Type":"application/json"
                },

                body:JSON.stringify({

                    contents:[
                        {
                            parts:[
                                {
                                    text:message
                                }
                            ]
                        }
                    ]

                })

            }

        );

        const data =
        await response.json();

        console.log(data);


        if(
            data.candidates &&
            data.candidates.length > 0
        ){

            return data.candidates[0]
            .content.parts[0].text;

        }

        else if(data.error){

            return data.error.message;

        }

        else{

            return "No response.";

        }

    }

    catch(error){

        console.log(error);

        return "Connection Error";

    }

}



/* TYPE EFFECT */

function typeText(element,text){

    let index = 0;

    const paragraph =
    document.createElement("p");

    element.appendChild(paragraph);


    const interval =
    setInterval(() => {

        paragraph.textContent +=
        text[index];

        index++;


        chatBox.scrollTop =
        chatBox.scrollHeight;


        if(index >= text.length){

            clearInterval(interval);

        }

    },20);

}



/* SEND BUTTON */

sendBtn.addEventListener(
    "click",
    sendMessage
);



/* ENTER KEY */

input.addEventListener(
    "keypress",
    function(e){

        if(e.key === "Enter"){

            sendMessage();

        }

    }
);



/* SUGGESTION BUTTONS */

const suggestionBtns =
document.querySelectorAll(
    ".suggestion-btn"
);


suggestionBtns.forEach((button) => {

    button.addEventListener(
        "click",
        () => {

            input.value =
            button.innerText;

            sendMessage();

        }
    );

});



/* BACK BUTTON */

backBtn.addEventListener(
    "click",
    () => {

        heroSection.style.display =
        "flex";

        backBtn.style.display =
        "none";

        chatBox.innerHTML = "";

    }
);



/* NEW CHAT */

newChatBtn.addEventListener(
    "click",
    () => {

        currentChat = [];

        chatBox.innerHTML = "";

        heroSection.style.display =
        "flex";

        backBtn.style.display =
        "none";

    }
);



/* LOAD CHAT */

function loadChat(index){

    chatBox.innerHTML = "";

    heroSection.style.display =
    "none";

    backBtn.style.display =
    "block";


    const chat =
    allChats[index];

    currentChat =
    [...chat.messages];


    chat.messages.forEach((msg) => {

        const messageDiv =
        document.createElement("div");

        messageDiv.classList.add(
            "message",
            msg.sender
        );

        messageDiv.innerHTML =
        `<p>${msg.text}</p>`;

        chatBox.appendChild(
            messageDiv
        );

    });


    chatBox.scrollTop =
    chatBox.scrollHeight;

}



/* HISTORY */

function renderHistory(){

    historyList.innerHTML = "";


    allChats.forEach((chat,index) => {

        const historyItem =
        document.createElement("div");

        historyItem.classList.add(
            "history-item"
        );


        // TITLE

        const title =
        document.createElement("span");

        title.textContent =
        chat.title;


        // DELETE BUTTON

        const deleteBtn =
        document.createElement("button");

        deleteBtn.innerHTML = "🗑";

        deleteBtn.classList.add(
            "delete-chat-btn"
        );


        // LOAD CHAT

        title.addEventListener(
            "click",
            () => {

                loadChat(index);

            }
        );


        // DELETE CHAT

        deleteBtn.addEventListener(
            "click",
            (e) => {

                e.stopPropagation();

                allChats.splice(index,1);

                localStorage.setItem(
                    "allChats",
                    JSON.stringify(allChats)
                );

                renderHistory();


                if(allChats.length === 0){

                    chatBox.innerHTML = "";

                    heroSection.style.display =
                    "flex";

                    backBtn.style.display =
                    "none";

                }

            }
        );


        historyItem.appendChild(title);

        historyItem.appendChild(deleteBtn);

        historyList.appendChild(
            historyItem
        );

    });

}



/* START */

renderHistory();