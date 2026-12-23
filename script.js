/* Font outlines are parsed by the pinned OpenType.js CDN build. */
var opentype = window.opentype;
if (!opentype) {
    throw new Error('OpenType.js did not load. Check your connection and refresh the page.');
}
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var makerjs = require('makerjs');
var App = /** @class */ (function () {
    function App() {
        var _this = this;
        this.renderCurrent = function () {
            _this.errorDisplay.textContent = '';
            var size = _this.sizeInput.valueAsNumber;
            if (!size)
                size = parseFloat(_this.sizeInput.value);
            if (!size)
                size = 100;
            _this.render(_this.selectFamily.selectedIndex, _this.selectVariant.selectedIndex, _this.textInput.value, size, _this.unionCheckbox.checked, _this.filledCheckbox.checked, _this.kerningCheckbox.checked, _this.separateCheckbox.checked, parseFloat(_this.bezierAccuracy.value) || undefined, _this.selectUnits.value, _this.fillInput.value, _this.strokeInput.value, _this.strokeWidthInput.value, _this.strokeNonScalingCheckbox.checked, _this.fillRuleInput.value);
        };
        this.loadVariants = function () {
            _this.selectVariant.options.length = 0;
            if (_this.selectFamily.selectedIndex < 0 && _this.selectFamily.options.length) {
                _this.selectFamily.selectedIndex = 0;
            }
            var f = _this.fontList.items[_this.selectFamily.selectedIndex];
            f.variants.forEach(function (v) { return _this.addOption(_this.selectVariant, v); });
            if (_this.requestedVariant) {
                _this.selectVariant.value = _this.requestedVariant;
                _this.requestedVariant = undefined;
            }
            if (_this.selectVariant.selectedIndex < 0 && _this.selectVariant.options.length) {
                _this.selectVariant.selectedIndex = 0;
            }
            _this.renderFontBrowser();
            _this.renderCurrent();
        };
        this.downloadSvg = function (event) {
            if (event) event.preventDefault();
            if (!_this.outputTextarea.value) return;
            _this.downloadFile(_this.outputTextarea.value, 'image/svg+xml;charset=utf-8', _this.safeFilename(_this.textInput.value) + '.svg');
        };
        this.downloadDxf = function (event) {
            if (event) event.preventDefault();
            var dxf = _this.renderDiv.getAttribute('data-dxf');
            if (!dxf) return;
            _this.downloadFile(dxf, 'application/dxf;charset=utf-8', _this.safeFilename(_this.textInput.value) + '.dxf');
        };
        this.downloadStl = async function (event) {
            if (event) {
                event.preventDefault();
            }
            try {
                var depth = Number(_this.stlHeightInput.value);
                if (!Number.isFinite(depth) || depth <= 0) {
                    throw new Error('Enter an extrusion depth greater than 0 mm.');
                }
                if (!_this.outputTextarea.value) {
                    throw new Error('There is no generated text to export yet.');
                }

                // Load the STL tooling only when it is needed so SVG/DXF users do not
                // have to wait for the optional 3D library to download.
                var modules = await Promise.all([
                    import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"),
                    import("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/SVGLoader.js"),
                    import("https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/exporters/STLExporter.js")
                ]);
                var THREE = modules[0];
                var SVGLoader = modules[1].SVGLoader;
                var STLExporter = modules[2].STLExporter;
                var loader = new SVGLoader();
                var svgData = loader.parse(_this.outputTextarea.value);
                var model = new THREE.Group();
                var shapeCount = 0;

                svgData.paths.forEach(function (path) {
                    SVGLoader.createShapes(path).forEach(function (shape) {
                        var geometry = new THREE.ExtrudeGeometry(shape, {
                            depth: depth,
                            bevelEnabled: false,
                            curveSegments: 12,
                            steps: 1
                        });
                        // SVG coordinates have their origin at the top-left. Flip Y while
                        // keeping the solid above the STL build plate with outward normals.
                        geometry.rotateX(Math.PI);
                        geometry.translate(0, 0, depth);
                        geometry.computeVertexNormals();
                        model.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial()));
                        shapeCount++;
                    });
                });

                if (!shapeCount) {
                    throw new Error('No filled text outlines were found. Enable "Filled paths" and try again.');
                }

                model.updateMatrixWorld(true);
                var exporter = new STLExporter();
                var stlData = exporter.parse(model, { binary: true });
                var blob = new Blob([stlData], { type: 'model/stl' });
                var url = URL.createObjectURL(blob);
                var link = document.createElement('a');
                var filename = (_this.textInput.value.trim() || 'text')
                    .replace(/[^a-z0-9._-]+/gi, '-')
                    .replace(/^-+|-+$/g, '') || 'text';
                link.href = url;
                link.download = _this.safeFilename(filename) + '.stl';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
                _this.errorDisplay.textContent = '';
            }
            catch (error) {
                _this.errorDisplay.textContent = 'Could not create STL: ' + (error && error.message ? error.message : String(error));
            }
        };
        this.copyToClipboard = async function () {
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(_this.outputTextarea.value);
                } else {
                    _this.outputTextarea.focus();
                    _this.outputTextarea.select();
                    document.execCommand('copy');
                }
                _this.copyToClipboardBtn.querySelector('span').textContent = 'Copied!';
                window.setTimeout(function () {
                    _this.copyToClipboardBtn.querySelector('span').textContent = 'Copy';
                }, 1600);
            } catch (error) {
                _this.errorDisplay.textContent = 'Could not copy SVG. Select the source below and copy it manually.';
            }
        };
        this.updateUrl = function () {
            var urlSearchParams = new URLSearchParams(window.location.search);
            urlSearchParams.set('font-select', _this.selectFamily.value);
            urlSearchParams.set('font-variant', _this.selectVariant.value);
            urlSearchParams.set('input-union', String(_this.unionCheckbox.checked));
            urlSearchParams.set('input-filled', String(_this.filledCheckbox.checked));
            urlSearchParams.set('input-kerning', String(_this.kerningCheckbox.checked));
            urlSearchParams.set('input-separate', String(_this.separateCheckbox.checked));
            urlSearchParams.set('input-text', _this.textInput.value);
            urlSearchParams.set('input-bezier-accuracy', _this.bezierAccuracy.value);
            urlSearchParams.set('dxf-units', _this.selectUnits.value);
            urlSearchParams.set('input-size', _this.sizeInput.value);
            urlSearchParams.set('input-fill', _this.fillInput.value);
            urlSearchParams.set('input-stroke', _this.strokeInput.value);
            urlSearchParams.set('input-strokeWidth', _this.strokeWidthInput.value);
            urlSearchParams.set('input-fill-rule', _this.fillRuleInput.value);
            urlSearchParams.set('stl-height', _this.stlHeightInput.value);
            var url = window.location.protocol
                + "//" + window.location.host
                + window.location.pathname
                + "?"
                + urlSearchParams.toString();
            window.history.replaceState({ path: url }, "", url);
            _this.copyString(window.location.href);
            _this.createLinkButton.querySelector('span').textContent = 'Copied';
            setTimeout(function () {
                _this.createLinkButton.querySelector('span').textContent = 'Link';
            }, 2000);
        };
        this.copyString = function (string) {
            _this.dummy.value = string;
            _this.dummy.type = 'text';
            _this.dummy.select();
            document.execCommand('copy');
            _this.dummy.type = 'hidden';
        };
        this.readUploadedFile = function (event) { return __awaiter(_this, void 0, void 0, function () {
            var element, files, buffer, font;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        element = event.currentTarget;
                        if (!(element.files.length === 0)) return [3 /*break*/, 1];
                        this.customFont = undefined;
                        return [3 /*break*/, 3];
                    case 1:
                        files = element.files[0];
                        return [4 /*yield*/, files.arrayBuffer()];
                    case 2:
                        buffer = _a.sent();
                        font = opentype.parse(buffer);
                        this.customFont = font;
                        _a.label = 3;
                    case 3:
                        this.renderCurrent();
                        return [2 /*return*/];
                }
            });
        }); };
        this.removeUploadedFont = function () {
            _this.fileUpload.value = null;
            _this.customFont = undefined;
            _this.renderCurrent();
        };
    }
    App.prototype.init = function () {
        var _this = this;
        this.errorDisplay = this.$('#error-display');
        this.fontCache = Object.create(null);
        this.renderSequence = 0;
        this.scheduleRender = debounce(this.renderCurrent, 80);
        this.fileUpload = this.$('#font-upload');
        this.fileUploadRemove = this.$('#font-upload-remove');
        this.selectFamily = this.$('#font-select');
        this.selectVariant = this.$('#font-variant');
        this.fontSearch = this.$('#font-search');
        this.fontBrowserResults = this.$('#font-browser-results');
        this.favoritesSection = this.$('#favorites-section');
        this.favoriteFonts = this.$('#favorite-fonts');
        this.favoriteCount = this.$('#favorite-count');
        this.fontResultCount = this.$('#font-result-count');
        this.fontLoadMore = this.$('#font-load-more');
        this.selectedFontName = this.$('#selected-font-name');
        this.previewFontFamilies = {};
        this.visibleFontCount = 24;
        this.favorites = this.readFavorites();
        this.previewStyle = document.createElement('style');
        this.previewStyle.id = 'google-font-preview-faces';
        document.head.appendChild(this.previewStyle);
        this.unionCheckbox = this.$('#input-union');
        this.filledCheckbox = this.$('#input-filled');
        this.kerningCheckbox = this.$('#input-kerning');
        this.separateCheckbox = this.$('#input-separate');
        this.textInput = this.$('#input-text');
        this.bezierAccuracy = this.$('#input-bezier-accuracy');
        this.selectUnits = this.$('#dxf-units');
        this.sizeInput = this.$('#input-size');
        this.renderDiv = this.$('#svg-render');
        this.outputTextarea = this.$('#output-svg');
        this.downloadButton = this.$("#download-btn");
        this.dxfButton = this.$("#dxf-btn");
        this.stlButton = this.$("#stl-btn");
        this.stlHeightInput = this.$("#stl-height");
        this.createLinkButton = this.$("#create-link");
        this.copyToClipboardBtn = this.$("#copy-to-clipboard-btn");
        this.dummy = this.$('#dummy');
        this.fillInput = this.$('#input-fill');
        this.strokeInput = this.$('#input-stroke');
        this.strokeWidthInput = this.$('#input-stroke-width');
        this.strokeNonScalingCheckbox = this.$('#input-stroke-non-scaling');
        this.fillRuleInput = this.$("#input-fill-rule");
        // Keep the controls compact when the viewport is tight. The accordion
        // headers remain visible; only their contents collapse.
        var compactViewport = window.matchMedia('(max-width: 720px), (max-height: 680px)').matches;
        var textAccordion = this.$('#text-accordion');
        if (compactViewport) textAccordion.open = false;
        document.querySelectorAll('.accordion > summary').forEach(function (summary) {
            summary.addEventListener('click', function () {
                var currentAccordion = summary.parentElement;
                if (!currentAccordion.open) {
                    document.querySelectorAll('.accordion[open]').forEach(function (openAccordion) {
                        if (openAccordion !== currentAccordion) openAccordion.open = false;
                    });
                }
            });
        });
        // Init units select.
        Object.values(makerjs.unitType).forEach(function (unit) { return _this.addOption(_this.selectUnits, unit); });
    };
    App.prototype.readQueryParams = function () {
        var urlSearchParams = new URLSearchParams(window.location.search);
        var selectFamily = urlSearchParams.get('font-select');
        var selectVariant = urlSearchParams.get('font-variant');
        var unionCheckbox = urlSearchParams.get('input-union');
        var filledCheckbox = urlSearchParams.get('input-filled');
        var kerningCheckbox = urlSearchParams.get('input-kerning');
        var separateCheckbox = urlSearchParams.get('input-separate');
        var textInput = urlSearchParams.get('input-text');
        var bezierAccuracy = urlSearchParams.get('input-bezier-accuracy');
        var selectUnits = urlSearchParams.get('dxf-units');
        var sizeInput = urlSearchParams.get('input-size');
        var fillInput = urlSearchParams.get('input-fill');
        var strokeInput = urlSearchParams.get('input-stroke');
        var strokeWidthInput = urlSearchParams.get('input-stroke-width');
        var strokeNonScalingCheckbox = urlSearchParams.get('input-stroke-non-scaling');
        var fillRuleInput = urlSearchParams.get('input-fill-rule');
        var stlHeight = urlSearchParams.get('stl-height');
        if (selectFamily !== "" && selectFamily !== null)
            this.selectFamily.value = selectFamily;
        if (selectVariant !== "" && selectVariant !== null)
            this.requestedVariant = selectVariant;
        if (selectUnits !== "" && selectUnits !== null)
            this.selectUnits.value = selectUnits;
        if (unionCheckbox !== "" && unionCheckbox !== null)
            this.unionCheckbox.checked = unionCheckbox === "true" ? true : false;
        if (filledCheckbox !== "" && filledCheckbox !== null)
            this.filledCheckbox.checked = filledCheckbox === "true" ? true : false;
        if (kerningCheckbox !== "" && kerningCheckbox !== null)
            this.kerningCheckbox.checked = kerningCheckbox === "true" ? true : false;
        if (separateCheckbox !== "" && separateCheckbox !== null)
            this.separateCheckbox.checked = separateCheckbox === "true" ? true : false;
        if (textInput !== "" && textInput !== null)
            this.textInput.value = textInput;
        if (bezierAccuracy !== "" && bezierAccuracy !== null)
            this.bezierAccuracy.value = bezierAccuracy;
        if (sizeInput !== "" && sizeInput !== null)
            this.sizeInput.value = sizeInput;
        if (fillInput !== "" && fillInput !== null)
            this.fillInput.value = fillInput;
        if (strokeInput !== "" && strokeInput !== null)
            this.strokeInput.value = strokeInput;
        if (strokeWidthInput !== "" && strokeWidthInput !== null)
            this.strokeWidthInput.value = strokeWidthInput;
        if (strokeNonScalingCheckbox !== "" && strokeNonScalingCheckbox !== null)
            this.strokeNonScalingCheckbox.checked = strokeNonScalingCheckbox === "true" ? true : false;
        if (fillRuleInput !== "" && fillRuleInput !== null)
            this.fillRuleInput.value = fillRuleInput;
        if (stlHeight !== "" && stlHeight !== null)
            this.stlHeightInput.value = stlHeight;
    };
    App.prototype.handleEvents = function () {
        var _this = this;
        this.fileUpload.onchange = this.readUploadedFile;
        this.fileUploadRemove.onclick = this.removeUploadedFont;
        this.selectFamily.onchange = this.loadVariants;
        this.fontSearch.oninput = function () {
            _this.visibleFontCount = 24;
            _this.renderFontBrowser();
        };
        this.fontLoadMore.onclick = function () {
            _this.visibleFontCount += 24;
            _this.renderFontBrowser();
        };
        this.selectVariant.onchange =
            this.sizeInput.oninput =
            this.sizeInput.onkeyup =
                        this.unionCheckbox.onchange =
                            this.filledCheckbox.onchange =
                                this.kerningCheckbox.onchange =
                                    this.separateCheckbox.onchange =
                                        this.bezierAccuracy.onchange =
                                            this.bezierAccuracy.onkeyup =
                                                this.selectUnits.onchange =
                                                    this.fillInput.onchange =
                                                        this.fillInput.onkeyup =
                                                            this.strokeInput.onchange =
                                                                this.strokeInput.onkeyup =
                                                                    this.strokeWidthInput.onchange =
                                                                        this.strokeWidthInput.onkeyup =
                                                                            this.strokeNonScalingCheckbox.onchange =
                                                                                this.fillRuleInput.onchange =
                                                                                    this.scheduleRender;
        // Is triggered on the document whenever a new color is picked
        document.addEventListener("coloris:pick", this.scheduleRender);
        this.textInput.oninput = function () {
            _this.scheduleRender();
            _this.updateFontPreviewText();
        };
        this.copyToClipboardBtn.onclick = this.copyToClipboard;
        this.downloadButton.onclick = this.downloadSvg;
        this.dxfButton.onclick = this.downloadDxf;
        this.stlButton.onclick = this.downloadStl;
        this.createLinkButton.onclick = this.updateUrl;
    };
    App.prototype.$ = function (selector) {
        return document.querySelector(selector);
    };
    App.prototype.addOption = function (select, optionText) {
        var option = document.createElement('option');
        option.text = optionText;
        option.value = optionText;
        select.options.add(option);
    };
    App.prototype.readFavorites = function () {
        try {
            var saved = JSON.parse(window.localStorage.getItem('google-font-to-svg-path-favorites') || '[]');
            return Array.isArray(saved) ? saved.filter(function (family, index) {
                return typeof family === 'string' && saved.indexOf(family) === index;
            }) : [];
        }
        catch (error) {
            return [];
        }
    };
    App.prototype.saveFavorites = function () {
        try {
            window.localStorage.setItem('google-font-to-svg-path-favorites', JSON.stringify(this.favorites));
        }
        catch (error) {
            this.errorDisplay.textContent = 'Your browser could not save favorites to local storage.';
        }
    };
    App.prototype.getPreviewFontFamily = function (font) {
        var index = this.fontList.items.indexOf(font);
        var previewFamily = 'GoogleFontPreview' + index;
        if (!this.previewFontFamilies[previewFamily]) {
            var variant = font.variants.indexOf('regular') !== -1 ? 'regular' : font.variants[0];
            var file = font.files[variant];
            if (file) {
                var weightMatch = variant.match(/^\d+/);
                var weight = weightMatch ? weightMatch[0] : '400';
                var style = /italic$/.test(variant) ? 'italic' : 'normal';
                file = file.replace('http:', 'https:');
                this.previewStyle.textContent += '@font-face{font-family:"' + previewFamily + '";src:url("' + file + '");font-style:' + style + ';font-weight:' + weight + ';font-display:swap;}';
            }
            this.previewFontFamilies[previewFamily] = true;
        }
        return previewFamily;
    };
    App.prototype.createFontCard = function (font) {
        var _this = this;
        var card = document.createElement('article');
        var isSelected = this.selectFamily.value === font.family;
        var isFavorite = this.favorites.indexOf(font.family) !== -1;
        card.className = 'font-card' + (isSelected ? ' is-selected' : '');

        var selectButton = document.createElement('button');
        selectButton.type = 'button';
        selectButton.className = 'font-card-select';
        selectButton.setAttribute('aria-pressed', String(isSelected));
        selectButton.onclick = function () {
            _this.selectFamily.value = font.family;
            _this.loadVariants();
        };

        var name = document.createElement('span');
        name.className = 'font-card-name';
        name.textContent = font.family;

        var preview = document.createElement('span');
        preview.className = 'font-card-preview';
        preview.textContent = this.textInput.value.trim() || 'Fantastic';
        preview.style.fontFamily = '"' + this.getPreviewFontFamily(font) + '", sans-serif';

        var meta = document.createElement('span');
        meta.className = 'font-card-meta';
        meta.textContent = (font.category || 'Font') + ' · ' + font.variants.length + ' styles';

        selectButton.appendChild(name);
        selectButton.appendChild(preview);
        selectButton.appendChild(meta);

        var favoriteButton = document.createElement('button');
        favoriteButton.type = 'button';
        favoriteButton.className = 'font-favorite-button' + (isFavorite ? ' is-favorite' : '');
        favoriteButton.textContent = isFavorite ? '★' : '☆';
        favoriteButton.title = isFavorite ? 'Remove from favorites' : 'Save to favorites';
        favoriteButton.setAttribute('aria-label', (isFavorite ? 'Remove ' : 'Add ') + font.family + (isFavorite ? ' from' : ' to') + ' favorites');
        favoriteButton.onclick = function () {
            _this.toggleFavorite(font.family);
        };

        card.appendChild(selectButton);
        card.appendChild(favoriteButton);
        return card;
    };
    App.prototype.renderFontCards = function (container, fonts) {
        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }
        var _this = this;
        fonts.forEach(function (font) {
            container.appendChild(_this.createFontCard(font));
        });
    };
    App.prototype.renderFontBrowser = function () {
        if (!this.fontList || !this.fontList.items.length) {
            return;
        }
        var search = this.fontSearch.value.trim().toLowerCase();
        var matchingFonts = this.fontList.items.filter(function (font) {
            return font.family.toLowerCase().indexOf(search) !== -1;
        });
        var visibleFonts = matchingFonts.slice(0, this.visibleFontCount);
        var favoriteFonts = this.favorites.map(function (family) {
            return this.fontList.items.find(function (font) { return font.family === family; });
        }, this).filter(Boolean);

        this.selectedFontName.textContent = this.selectFamily.value || 'None';
        this.favoriteCount.textContent = favoriteFonts.length + ' saved';
        this.favoritesSection.hidden = favoriteFonts.length === 0;
        this.renderFontCards(this.favoriteFonts, favoriteFonts);
        this.renderFontCards(this.fontBrowserResults, visibleFonts);
        this.fontResultCount.textContent = matchingFonts.length === visibleFonts.length
            ? matchingFonts.length + ' fonts'
            : 'Showing ' + visibleFonts.length + ' of ' + matchingFonts.length;
        this.fontLoadMore.hidden = matchingFonts.length <= visibleFonts.length;
    };
    App.prototype.toggleFavorite = function (family) {
        var index = this.favorites.indexOf(family);
        if (index === -1) {
            this.favorites.push(family);
        }
        else {
            this.favorites.splice(index, 1);
        }
        this.saveFavorites();
        this.renderFontBrowser();
    };
    App.prototype.updateFontPreviewText = function () {
        var previews = document.querySelectorAll('.font-card-preview');
        var previewText = this.textInput.value.trim() || 'Fantastic';
        previews.forEach(function (preview) {
            preview.textContent = previewText;
        });
    };
    App.prototype.getGoogleFonts = function (apiKey) {
        var _this = this;
        var xhr = new XMLHttpRequest();
        xhr.open('get', 'https://www.googleapis.com/webfonts/v1/webfonts?key=' + apiKey, true);
        xhr.onloadend = function () {
            _this.fontList = JSON.parse(xhr.responseText);
            _this.fontList.items.forEach(function (font) { return _this.addOption(_this.selectFamily, font.family); });
            _this.handleEvents();
            _this.readQueryParams();
            _this.loadVariants();
        };
        xhr.send();
    };
    App.prototype.callMakerjs = function (font, text, size, union, filled, kerning, separate, bezierAccuracy, units, fill, stroke, strokeWidth, strokeNonScaling, fillRule) {
        //generate the text using a font
        var textModel = new makerjs.models.Text(font, text, size, union, false, bezierAccuracy, { kerning: kerning });
        if (separate) {
            for (var i in textModel.models) {
                textModel.models[i].layer = i;
            }
        }
        var svg = makerjs.exporter.toSVG(textModel, {
            fill: filled ? fill : undefined,
            stroke: stroke ? stroke : undefined,
            strokeWidth: strokeWidth ? strokeWidth : undefined,
            fillRule: fillRule ? fillRule : undefined,
            scalingStroke: !strokeNonScaling,
        });
        var dxf = makerjs.exporter.toDXF(textModel, { units: units, usePOLYLINE: true });
        this.renderDiv.innerHTML = svg;
        this.renderDiv.setAttribute('data-dxf', dxf);
        this.outputTextarea.value = svg;
    };
    App.prototype.render = function (fontIndex, variantIndex, text, size, union, filled, kerning, separate, bezierAccuracy, units, fill, stroke, strokeWidth, strokeNonScaling, fillRule) {
        var _this = this;
        var selectedFont = this.fontList && this.fontList.items[fontIndex];
        if (!selectedFont) return;
        var variant = selectedFont.variants[variantIndex] || selectedFont.variants[0];
        var url = selectedFont.files[variant].replace('http:', 'https:');
        var renderId = ++this.renderSequence;
        var renderWithFont = function (font) {
            if (renderId !== _this.renderSequence) return;
            _this.callMakerjs(font, text, size, union, filled, kerning, separate, bezierAccuracy, units, fill, stroke, strokeWidth, strokeNonScaling, fillRule);
        };

        if (this.customFont !== undefined) {
            renderWithFont(this.customFont);
            return;
        }

        // A font is downloaded and parsed once, rather than on every keystroke.
        if (!this.fontCache[url]) {
            this.fontCache[url] = new Promise(function (resolve, reject) {
                opentype.load(url, function (error, font) {
                    if (error) reject(error);
                    else resolve(font);
                });
            });
        }
        this.fontCache[url].then(renderWithFont).catch(function (error) {
            if (renderId === _this.renderSequence) {
                _this.errorDisplay.textContent = error && error.message ? error.message : String(error);
            }
        });
    };
    App.prototype.safeFilename = function (value) {
        return (value.trim() || 'text').replace(/[^a-z0-9._-]+/gi, '-').replace(/^-+|-+$/g, '') || 'text';
    };
    App.prototype.downloadFile = function (content, type, filename) {
        var blob = content instanceof Blob ? content : new Blob([content], { type: type });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    };
    return App;
}());
var app = new App();
window.onload = function () {
    app.init();
    app.getGoogleFonts('AIzaSyAOES8EmKhuJEnsn9kS1XKBpxxp-TgN8Jc');
};
/**
 * Creates and returns a new debounced version of the passed function that will
 * postpone its execution until after wait milliseconds have elapsed since the last time it was invoked.
 *
 * @param callback
 * @param wait
 * @returns
 */
function debounce(callback, wait) {
    if (wait === void 0) { wait = 200; }
    var timeoutId = null;
    return function () {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            args[_i] = arguments[_i];
        }
        window.clearTimeout(timeoutId);
        timeoutId = window.setTimeout(function () {
            callback.apply(null, args);
        }, wait);
    };
}
