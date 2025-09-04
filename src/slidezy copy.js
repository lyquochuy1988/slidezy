function Slidezy(selector, options = {}) {
    this.container = document.querySelector(selector);

    if (!this.container) {
        console.error(`Slidezy container ${selector} not found.`);
        return;
    }

    this.opt = Object.assign({
        items: 3,
        speed: 300,
        loop: true,
        nav: true,
        slideBy: 1,
        controls: true,
        controlsText: ["<", ">"],
        previousButton: null,
        nextButton: null,
        autoplay: false,
        autoplayTimeout: 3000,
        autoplayHoverStop: true,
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

        if (this.opt.autoplayHoverStop) {
            this.container.onmouseenter = () => this._stopAutoplay();
            this.container.onmouseleave = () => this._startAutoplay();
        }
    }
}

Slidezy.prototype._startAutoplay = function() {
    const slideBy = this._getSlideBy();

    this.autoTimer = setInterval(() => {
        this.moveSlide(slideBy)
    }, this.opt.autoplayTimeout);
}

Slidezy.prototype._stopAutoplay = function() {
    clearInterval(this.autoTimer);
}

Slidezy.prototype._createContent = function() {
    this.content = document.createElement("div");
    this.content.classList.add("slidezy-content");
    this.container.appendChild(this.content);
}

Slidezy.prototype._getSlideCount = function() {
    return this.opt.loop ? this.slides.length - (this.opt.items + this.opt.slideBy) * 2 : this.slides.length;
}

Slidezy.prototype._getSlideBy = function() {
    return this.opt.slideBy === "page" ? this.opt.items : this.opt.slideBy;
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
            this.currentIndex = this.opt.loop ? i * this.opt.items + (this.opt.items + this.opt.slideBy) : i * this.opt.items;
            this._updatePosition();
        }

        this.navWrapper.appendChild(dots);
    }

    this.container.appendChild(this.navWrapper);
}



Slidezy.prototype._createTrack = function() {
    this.track = document.createElement("div");
    this.track.classList.add("slidezy-track");

    if (this.opt.loop) {
        const slideByVal = this._getSlideBy(); // 3
        const total = this.opt.items + slideByVal; // 6        // số clone mong muốn ở 2 đầu
        const orig = this.slides.slice();  // 5               // giữ bản gốc (tham chiếu)
        const n = orig.length; // 5


        //  5 1 2 3 4 5 [1 2 3 4 5] 1 2 3 4 5 1

        // helper: modulo an toàn
        const idx = i => ((i % n) + n) % n;

        // -6 % 5  = -1 + 5 % 5 = 4  ======>   [5, ]
        // -5 % 5  = -0 + 5 % 5 = 0  ======>   [5, 1, ]
        // -4 % 5  = -4 + 5 % 5 = 1  ======>   [5, 1, 2]
        // -3 % 5  = -3 + 5 % 5 = 2  ======>   [5, 1, 2, 3]
        // -2 % 5  = -2 + 5 % 5 = 3  ======>   [5, 1, 2, 3, 4]
        // -1 % 5  = -1 + 5 % 5 = 4  ======>   [5, 1, 2, 3, 4, 5]
        // =========================
        // 0 % 5  = 0 + 5 % 5 = 0  ======>     [5, 1, 2, 3, 4, 5, 1]
        // 1 % 5  = 1 + 5 % 5 = 1  ======>     [5, 1, 2, 3, 4, 5, 1, 2]
        // 2 % 5  = 2 + 5 % 5 = 2  ======>     [5, 1, 2, 3, 4, 5, 1, 2, 3]
        // 3 % 5  = 3 + 5 % 5 = 3  ======>     [5, 1, 2, 3, 4, 5, 1, 2, 3, 4]
        // 4 % 5  = 4 + 5 % 5 = 4  ======>     [5, 1, 2, 3, 4, 5, 1, 2, 3, 4, 5]
        // 5 % 5  = 0 + 5 % 5 = 0  ======>     [5, 1, 2, 3, 4, 5, 1, 2, 3, 4 ,5, 1]

        // cloneHead: lấy total phần từ cuối (theo thứ tự đúng)
        const cloneHead = [];
        for (let i = total; i > 0; i--) {
            // 6 5 4 3 2 1           
            cloneHead.push(orig[idx(-i)].cloneNode(true));
        }       

        // cloneTail: lấy total phần từ đầu (theo thứ tự đúng)
        const cloneTail = [];
        for (let i = 0; i < total; i++) {
            // 0 1 2 3 4 5
            cloneTail.push(orig[idx(i)].cloneNode(true));
        }

        // cloneHead + original nodes + cloneTail
        this.slides = cloneHead.concat(orig, cloneTail);
    }

    this.slides.forEach(slide => {
        slide.classList.add("slidezy-slide");
        slide.style.flexBasis = `calc(100% / ${this.opt.items})`;
        this.track.appendChild(slide);
    });

    this.content.appendChild(this.track);
};

Slidezy.prototype._createControls = function() {
    this.prevBtn = this.opt.previousButton ? document.querySelector(this.opt.previousButton) : document.createElement("button");
    this.nextBtn = this.opt.nextButton ? document.querySelector(this.opt.nextButton) : document.createElement("button");

    if (!this.opt.previousButton) {
        this.prevBtn.classList.add("slidezy-previous");
        this.prevBtn.textContent = this.opt.controlsText[0];
        this.content.appendChild(this.prevBtn);
    }

    if (!this.opt.nextButton) {
        this.nextBtn.classList.add("slidezy-next");
        this.nextBtn.textContent = this.opt.controlsText[1];
        this.content.appendChild(this.nextBtn);
    }


    const slideBy = this._getSlideBy();

    this.prevBtn.onclick = () => this.moveSlide(-slideBy);
    this.nextBtn.onclick = () => this.moveSlide(slideBy);
}

Slidezy.prototype.moveSlide = function(step) {
    if (this._isAnimating) return;
    this._isAnimating = true;

    this.currentIndex = Math.min(Math.max(this.currentIndex + step, 0), this.slides.length - this.opt.items);
    setTimeout(() => {
            if (this.opt.loop) {            
                const maxIndex = this.slides.length - this.opt.items;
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
        }
    , this.opt.speed);
    this._updatePosition();
}

Slidezy.prototype._updateNav = function() {
    const slideCount = this._getSlideCount();    
    let realIndex = this.currentIndex;    

    if (this.opt.loop) {
        realIndex = (this.currentIndex - (this.opt.items + this.opt.slideBy) + slideCount) %  slideCount;
    }

    const pageIndex = Math.floor(realIndex / this.opt.items);
    
    const dots = Array.from(this.navWrapper.children);
    dots.forEach((dot, index) => {
        dot.classList.toggle("active", index === pageIndex);
    })
}

Slidezy.prototype._updatePosition = function(instant = false) {
    this.track.style.transition = instant ? "none" : `transform ease ${this.opt.speed}ms`;
    this.offset = -(this.currentIndex * 100 / this.opt.items);
    this.track.style.transform = `translateX(${this.offset}%)`;

    if (this.opt.nav && !instant) {
        this._updateNav();
    }
}
