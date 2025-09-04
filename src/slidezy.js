function Slidezy(selector, options = {}) {
    this.container = document.querySelector(selector);
    if (!this.container) {
        console.error(`Slidezy container : ${selector} not found.`);
        return;
    }

    this.opt = Object.assign({
        items: 1,
        speed: 300,
        loop: false,
        slideBy: 1,
        nav: false,
        controls: true,
        controlsText: ["<", ">"],
        previousButton: null,
        nextButton: null,
        autoplay: false,
        autoplayTimeout: 3000,
        autoplayHoverPause: true,
    }, options);

    this.slides = Array.from(this.container.children);
    this.currentIndex = this.opt.loop ? (this.opt.items + this.opt.slideBy) : 0;
    this._init();
    this._updatePosition();
}

Slidezy.prototype._init = function() {
    this.container.classList.add("slidezy-wrapper");

    this._createContent();
    this._createTrack();

    if (this.opt.controls) {
        this._createControls();
    }

    if (this.opt.nav) {
        this._createNav();
    }

    if (this.opt.autoplay) {
        this._startAutoplay();

        if (this.opt.autoplayHoverPause) {
            this.container.onmouseenter = () => this._stopAutoplay();
            this.container.onmouseleave = () => this._startAutoplay();
        }
    }
}

Slidezy.prototype._startAutoplay = function() {
    const slideBy = this._getSlideBy();
    this.autoplayTimer = setInterval(() => {
        this.moveSlide(slideBy);
    }, this.opt.autoplayTimeout);
}

Slidezy.prototype._stopAutoplay = function() {
    clearInterval(this.autoplayTimer);
}

Slidezy.prototype._createContent = function() {
    this.content = document.createElement("div");
    this.content.classList.add("slidezy-content");
    this.container.appendChild(this.content);
}

Slidezy.prototype._createTrack = function() {
    this.track = document.createElement("div");
    this.track.classList.add("slidezy-track");

    if (this.opt.loop) {
        const slideByVal = this._getSlideBy(); // 3
        const orig = this.slides.slice();
        const n = orig.length;
        const total = this.opt.items + slideByVal;

        const idx = i => ((i % n) + n) % n;

        const cloneHead = [];
        for (let i = total; i > 0; i--) {
            cloneHead.push(orig[idx(-i)].cloneNode(true));
        }

        const cloneTail = [];
        for (let i = 0; i < total; i++) {
            cloneTail.push(orig[idx(i)].cloneNode(true));
        } 
        this.slides = cloneHead.concat(orig.concat(cloneTail));
    }  

    this.slides.forEach(slide => {
        slide.classList.add("slidezy-slide");
        slide.style.flexBasis = `calc(100% / ${this.opt.items})`;
        this.track.appendChild(slide);
    });

    this.content.appendChild(this.track);
}

Slidezy.prototype._createControls = function() {
    this.prevBtn = this.opt.previousButton ? document.querySelector(this.opt.previousButton) : document.createElement("button");
    this.nextBtn = this.opt.nextButton ? document.querySelector(this.opt.nextButton) : document.createElement("button");

    if (!this.opt.previousButton) {
        this.prevBtn.textContent = this.opt.controlsText[0];
        this.prevBtn.classList.add("slidezy-previous");
        this.content.appendChild(this.prevBtn);
    }

    if (!this.opt.nextButton) {        
        this.nextBtn.textContent = this.opt.controlsText[1];
        this.nextBtn.classList.add("slidezy-next");
        this.content.appendChild(this.nextBtn);
    }

    const slideSize = this._getSlideBy();

    this.prevBtn.onclick = () => this.moveSlide(-slideSize);
    this.nextBtn.onclick = () => this.moveSlide(slideSize);
}

Slidezy.prototype._createNav = function() {
    this.navWrapper = document.createElement("div");
    this.navWrapper.classList.add("slidezy-nav");

    const slideCount = this._getSlideCount();
    const pageCount = Math.ceil(slideCount / this.opt.items);

    for (let i = 0; i < pageCount; i++) {
        const dots = document.createElement("button");
        dots.classList.add("slidezy-dot");

        if (i === 0) dots.classList.add("active");
        
        dots.onclick = () => {
            this.currentIndex = this.opt.loop ? (i * this.opt.items) + (this.opt.items + this.opt.slideBy) : i * this.opt.items;
            this._updatePosition();
        }

        this.navWrapper.appendChild(dots);
    }

    this.container.appendChild(this.navWrapper);
}

Slidezy.prototype._updateNav = function() {
    // realIndex => pageIndex (0, 1) => compare with dots
    let realIndex = this.currentIndex;
    const slideCount = this._getSlideCount();
    if (this.opt.loop) {
        realIndex = (this.currentIndex - (this.opt.items + this.opt.slideBy) + slideCount) % slideCount;
    }

    const pageIndex = Math.floor(realIndex / this.opt.items);
    
    const dots = Array.from(this.navWrapper.children);
    dots.forEach((dot, index) => {
        dot.classList.toggle("active", index === pageIndex);
    })
}

Slidezy.prototype._getSlideBy = function() {
    return this.opt.slideBy === "page" ? this.opt.items : this.opt.slideBy;
}

Slidezy.prototype._getSlideCount = function() {
    return this.opt.loop ? this.slides.length - (this.opt.items + this.opt.slideBy) * 2 : this.slides.length;
}
//  0 1 2 3 4 5  6 7 8 9 10 11 12 13 14 15 16

Slidezy.prototype.moveSlide = function(step) {
    if (this._isAnimating) return;
    this._isAnimating = true;

    const maxIndex = this.slides.length - this.opt.items;
    this.currentIndex = Math.min(Math.max(this.currentIndex + step, 0), maxIndex);

    setTimeout(() => {
        if (this.opt.loop) {
            const slideCount = this._getSlideCount();

            if (this.currentIndex < this.opt.items + this.opt.slideBy) {
                this.currentIndex = this.currentIndex + slideCount;
                this._updatePosition(true);
            } else if (this.currentIndex >= slideCount + this.opt.items + this.opt.slideBy) {
                this.currentIndex = this.currentIndex - slideCount;
                this._updatePosition(true);
            }
        }
        this._isAnimating = false;
    }, this.opt.speed)
    this._updatePosition();
}

Slidezy.prototype._updatePosition = function(instant = false) {
    this.track.style.transition = instant ? "none" : `transform ease ${this.opt.speed}ms`;
    this.offset = -(this.currentIndex * 100 / this.opt.items);
    this.track.style.transform = `translateX(${this.offset}%)`;

    if (this.opt.nav && !instant) {
        this._updateNav();
    }
}


