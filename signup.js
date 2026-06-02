document.querySelector('form').addEventListener('submit',function(e){
    e.preventDefault(); // stop form from going to the timer page immedietly
    let name=document.getElementById("name").value;
    let password=document.getElementById("password").value;
    let confirm=document.getElementById("confirmPassword").value;
    if(password!==confirm)
{
    showToast("Passwords do not match",'error');
    return;
}
let users=JSON.parse(localStorage.getItem("users")) || {};
users[name]={"password": password};
localStorage.setItem("users",JSON.stringify(users));

showToast("Account created successfully! Please log in.",'success');
setTimeout(() =>
{
     window.location.href="form.html";
}, 3000);

});
function showToast(message,type)
{
    const toast=document.getElementById("toast");
    const toastMessage=document.getElementById("toastMessage");
    toastMessage.textContent = message;
    toast.className="toast show "+type;

}
document.getElementById("closeBtn").addEventListener("click",() =>
{
  document.getElementById("toast").classList.remove('show');
});