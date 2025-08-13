// Парсинг данных
const urlParams = new URLSearchParams(window.location.search);
const clans = JSON.parse(decodeURIComponent(urlParams.get('clans')));

// Цвета для кланов
const colors = [
    0xff5733, 0x33ff57, 0x3357ff, 0xf033ff, 
    0xff33a8, 0x33fff5, 0xc2ff33
];

// Создание 3D объектов
clans.forEach((clan, index) => {
    const color = new THREE.Color(colors[index % colors.length]);
    
    // Основной куб территории
    const geometry = new THREE.BoxGeometry(1.5, 0.3, 1.5);
    const material = new THREE.MeshPhongMaterial({ 
        color,
        emissive: color,
        emissiveIntensity: 0.2
    });
    
    const cube = new THREE.Mesh(geometry, material);
    
    // Позиционирование по спирали
    const angle = (index / clans.length) * Math.PI * 2;
    const radius = 2 + (index * 0.5);
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    
    cube.position.set(x, 0, z);
    cube.userData = clan;
    
    scene.add(cube);
    
    // Текстовый спрайт
    createClanLabel(clan.name, x, z + 1.8);
    
    // Столбик баланса
    createBalanceBar(clan.balance, x, z);
});

// Создание подписи клана
function createClanLabel(text, x, z) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.font = 'Bold 28px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(text, canvas.width/2, 50);
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(material);
    
    sprite.position.set(x, 1.5, z);
    sprite.scale.set(3, 1.5, 1);
    scene.add(sprite);
}

// Визуализация баланса
function createBalanceBar(balance, x, z) {
    const height = Math.min(balance / 10000, 5);
    
    const geometry = new THREE.CylinderGeometry(0.3, 0.3, height, 16);
    const material = new THREE.MeshPhongMaterial({ 
        color: 0x00ff00,
        transparent: true,
        opacity: 0.8
    });
    
    const cylinder = new THREE.Mesh(geometry, material);
    cylinder.position.set(x, height/2, z);
    scene.add(cylinder);
}

// Обработчик клика
window.addEventListener('click', () => {
    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObjects(scene.children);
    
    if (intersects.length > 0 && intersects[0].object.userData) {
        const clan = intersects[0].object.userData;
        const infoDiv = document.getElementById('info');
        
        infoDiv.innerHTML = `
            <h2>${clan.name}</h2>
            <p>ID: ${clan.id}</p>
            <p>Участников: ${clan.members}</p>
            <p>Баланс: ${clan.balance} монет</p>
            <p>Основатель: ${clan.creator}</p>
        `;
    }
});