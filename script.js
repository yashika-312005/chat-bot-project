const messageInput = document.querySelector(".message-input")
const chatBody = document.querySelector(".chat-body")
const sendMessageButton = document.querySelector("#send-message");
const fileInput= document.querySelector("#file-input");
const fileUploadWrapper = document.querySelector(".file-upload-wrapper");
const fileCancelButton = document.querySelector("#file-cancel");
const chatbotToggler = document.querySelector("#chatbot-toggle");
const closeChatbot = document.querySelector("#close-chatbot")




//API setup
const API_key="AIzaSyBfIzy8dPf3EM3ovy3R6tWY2SE4viPy-QQ";
const API_URL=`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_key}`
const userData = {
  message:null,
  file:{
    data:null,
    mime_type:null
  }
}

const chatHistory = [];
const initialInputHeight = messageInput.scrollHeight;

//create message element with dynamic classes and return it
const createMessageElement = (Content,...classes) => {
  const div = document.createElement("div");
  div.classList.add("message",...classes);
  div.innerHTML=Content;
  return div;
}

//Generate bot response using API
const generateBotResponse = async (incomingMessageDiv) => {
  const messageElement=incomingMessageDiv.querySelector(".message-text");
  //Add user message to chat history
  chatHistory.push({
        role: "user",
        parts: [{text:userData.message },...(userData.file.data ?[{inline_data:userData.file}]:
           []) ]
      });

  const requestOptions ={
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body: JSON.stringify({
      contents:chatHistory
    
    })
  }
      
   try{
     const response = await fetch(API_URL,requestOptions);
     const data=await response.json();
     if(!response.ok) throw new Error(data.error.message);
    

    //Extract and display bot's response text
    const apiResponseText = data.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, "$1").trim();
    messageElement.innerText = apiResponseText;
   } catch(error){
    console.log(error);
    messageElement.innerText = error.message;

    //Add bot response to chathistory
    chatHistory.push({
        role: "model",
        parts: [{text:apiResponseText } ]
      });
    messageElement.style.color="#ff0000";
   }finally{
    userData.file={};
    incomingMessageDiv.classList.remove("thinking");
    chatBody.scrollTo({top: chatBody.scrollHeight, behavior:"smooth"});
   }
} 


//handle outgoing user messages
const handleOutgoingMessage=(e)=>{
  e.preventDefault() 
  userData.message = messageInput.value.trim();
  messageInput.value="";
   fileUploadWrapper.classList.remove("file-uploaded");
   messageInput.dispatchEvent(new Event("input"));  
//create and display user messages
const messageContent  = ` <div class="message-text"></div>${userData.file.data 
  ? `<img src="data:${userData.file.mime_type};base64,${userData.file.data}" class="attachment"/>`
  : ""}
`;

                     

   const outgoingMessageDiv= createMessageElement(messageContent,"user-message")
   outgoingMessageDiv.querySelector(".message-text").textContent= userData.message;
   chatBody.appendChild(outgoingMessageDiv);
   chatBody.scrollTo({top: chatBody.scrollHeight, behavior:"smooth"});

   setTimeout(()=>{
   const messageContent  =`<svg class="bot-avatar" xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="#4a76fd">
          <path d="M12 2c.552 0 1 .448 1 1v1.062C17.062 4.565 20 7.823 20 12c0 4.418-3.582 8-8 8s-8-3.582-8-8c0-4.177 2.938-7.435 7-7.938V3c0-.552.448-1 1-1zm0 2C8.691 4 6 6.691 6 10s2.691 6 6 6 6-2.691 6-6-2.691-6-6-6zm-2 7c.552 0 1 .448 1 1s-.448 1-1 1-1-.448-1-1 .448-1 1-1zm4 0c.552 0 1 .448 1 1s-.448 1-1 1-1-.448-1-1 .448-1 1-1z"/>
        </svg>
        <div class="message-text">
          <div class="thinking-indicator">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
          </div>`
        
    //create and display user messages
   const incomingMessageDiv= createMessageElement(messageContent,"bot-message","thinking")
   
   chatBody.appendChild(incomingMessageDiv);
   chatBody.scrollTo({top:chatBody.scrollHeight, behavior:"smooth"});
   generateBotResponse(incomingMessageDiv);
   },600)
}
//handle enter key press for sending message
messageInput.addEventListener("keydown",(e)=>{
   const userMessage= e.target.value.trim();
   if(e.key === "Enter"&& userMessage && !e.shiftkey && window.innerWidth > 768){
   handleOutgoingMessage(e);
   }
});

//Adjust input file height dynamically 
messageInput.addEventListener("input",(e)=>{
  messageInput.style.height=`${initialInputHeight}px`
    messageInput.style.height=`${messageInput.scrollHeight}px`
    document.querySelector(".chat-form").style.borderRadius = messageInput.scrollHeight > 
    initialInputHeight ? "15px" : "32px";
})

// Handle file input change and previw the selected file
fileInput.addEventListener("change",()=>{
  const file= fileInput.files[0];
  if(!file) return;
  
 const reader = new FileReader();
 reader.onload = (e) => {
   fileUploadWrapper.querySelector("img").src= e.target.result;
   fileUploadWrapper.classList.add("file-uploaded");
  const base64string = e.target.result.split(",")[1];
//store file data into the userdata
  userData.file={
    data:base64string,
    mime_type:file.type
  }
 fileInput.value="";
 }
 reader.readAsDataURL(file)
});

//cancel-file-upload
fileCancelButton.addEventListener("click",() =>{
  userData.file={};
  fileUploadWrapper.classList.remove("file-uploaded");
});

// Initialize emoji picker
const emojiPickerContainer = document.querySelector("#emoji-picker-container");

const picker = new EmojiMart.Picker({
  theme: "light",
  skinTonePosition: "none",
  previewPosition: "none",
  onEmojiSelect: (emoji) => {
    messageInput.value += emoji.native; // insert emoji into textarea
  }
});

// put picker inside the dedicated container
emojiPickerContainer.appendChild(picker);
const emojiBtn = document.querySelector("#emoji-btn");
emojiBtn.addEventListener("click", () => {
  emojiPickerContainer.style.display =
    emojiPickerContainer.style.display === "none" ? "block" : "none";
});

sendMessageButton.addEventListener("click",(e) => handleOutgoingMessage(e));
document.querySelector("#file-upload").addEventListener("click",() => fileInput.click());
chatbotToggler.addEventListener("click" , () => document.body.classList.toggle("show-chatbot"));

closeChatbot.addEventListener("click",() => document.body.classList.remove("show-chatbot"));