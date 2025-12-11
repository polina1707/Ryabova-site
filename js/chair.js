const images = ['/img/стул1.jpg', '/img/стул_лофт.png'];
let currentIndex = 0;

function changeImage() {
    currentIndex = currentIndex === 0 ? 1 : 0;
    document.getElementById('mainImage').src = images[currentIndex];
    
    document.querySelectorAll('.thumbnail').forEach((thumb, idx) => {
        thumb.classList.toggle('active', idx === currentIndex);
    });
}

function setImage(index) {
    currentIndex = index;
    document.getElementById('mainImage').src = images[index];
    document.querySelectorAll('.thumbnail').forEach((thumb, idx) => {
        thumb.classList.toggle('active', idx === index);
    });
}

document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.thumbnail').forEach((thumb, index) => {
        thumb.addEventListener('click', () => setImage(index));
    });
});