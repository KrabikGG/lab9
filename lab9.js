const StatsLogger = {
    printStats() {
        console.log(`[System]: Герой ${this.name} має ${this.health} HP.`);
    }
};

class Character {
    #hp;

    constructor(name, maxHp, power) {
        this.name = name;
        this.maxHp = maxHp;
        this.power = power;
        this.#hp = maxHp;
    }

    get health() {
        return this.#hp;
    }

    takeDamage(amount) {
        this.#hp = Math.max(0, this.#hp - amount);
    }

    heal(amount) {
        this.#hp = Math.min(this.maxHp, this.#hp + amount);
    }

    useSpecial() {
        return `${this.name} використовує базову здібність!`;
    }
}

Object.assign(Character.prototype, StatsLogger);

class Warrior extends Character {
    constructor(name, maxHp, power, special) {
        super(name, maxHp, power);
        this.stamina = special;
    }
    useSpecial() {
        if (this.stamina >= 5) {
            this.stamina -= 5;
            return `${this.name} використовує Бойовий клич! Залишилось стаміни: ${this.stamina}`;
        } else {
            return `${this.name} занадто втомився для спец. здатності!`;
        }
    }
}

class Mage extends Character {
    constructor(name, maxHp, power, special) {
        super(name, maxHp, power);
        this.mana = special;
    }
    useSpecial() {
        if (this.mana >= 20) {
            this.mana -= 20;
            return `${this.name} чаклує Магічний постріл! Залишилось мани: ${this.mana}`;
        } else {
            return `${this.name} недостатньо мани!`;
        }
    }
}

class Archer extends Character {
    constructor(name, maxHp, power, special) {
        super(name, maxHp, power);
        this.arrows = special;
    }
    useSpecial() {
        if (this.arrows > 0) {
            this.arrows -= 1;
            return `${this.name} випускає стрілу! Стріл залишилось: ${this.arrows}`;
        } else {
            return `${this.name} закінчилися стріли!`;
        }
    }
}

class CharacterFactory {
    static create(data) {
        switch (data.type) {
            case 'warrior': return new Warrior(data.name, data.maxHp, data.power, data.special);
            case 'mage': return new Mage(data.name, data.maxHp, data.power, data.special);
            case 'archer': return new Archer(data.name, data.maxHp, data.power, data.special);
            default: return new Character(data.name, data.maxHp, data.power);
        }
    }
}

class SquadManager {
    #members = [];

    async loadHeroes(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error("Файл не знайдено"); 
            const data = await response.json();
            
            this.#members = data.map(heroData => CharacterFactory.create(heroData));
            this.renderAll();
        } catch (error) {
            console.error("Помилка завантаження:", error.message);
        }
    }

    renderAll() {
        const container = document.getElementById('squad-container');
        container.innerHTML = '';
        
        this.#members.forEach((hero, index) => {
            const card = document.createElement('div');
            card.className = 'hero-card';
            card.innerHTML = `
                <h3>${hero.name} (${hero.constructor.name})</h3>
                <p>Очки здоров'я: <span id="hp-${index}">${hero.health}</span> / ${hero.maxHp}</p>
                <p>Ресурс: ${hero.stamina || hero.mana || hero.arrows || 'N/A'}</p>
                <button onclick="interact(${index}, 'attack')">Атака</button>
                <button onclick="interact(${index}, 'heal')">Лікування</button>
                <button onclick="interact(${index}, 'special')">Спец. здібність</button>
            `;
            container.appendChild(card);
        });
    }

    getMember(index) { return this.#members[index]; }
}

const manager = new SquadManager();
manager.loadHeroes('lab9.json');

function interact(index, action) {
    const hero = manager.getMember(index);
    if (action === 'attack') hero.takeDamage(10);
    if (action === 'heal') hero.heal(10);
    if (action === 'special') alert(hero.useSpecial());
    
    hero.printStats();
    manager.renderAll();
}