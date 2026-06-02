// If a user is already logged in, go directly to the timer
if (localStorage.getItem('currentUser')) {
    window.location.href = 'timer.html';
}

document.querySelector('form').addEventListener('submit',function(e)
{
    e.preventDefault();
    let name=document.getElementById("name").value;
    let password=document.getElementById("password").value;
    let users=JSON.parse(localStorage.getItem("users")) || {};
    if(users[name] && users[name].password === password)
    {
        showToast("Login successful", "success");
        // mark this user as the logged-in user so future visits skip the login
        localStorage.setItem('currentUser', name);
        setTimeout(() => {
            window.location.href="timer.html";
        }, 1000);
    }
    else
    {
        showToast("Invalid username or password", "error");
    }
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
})