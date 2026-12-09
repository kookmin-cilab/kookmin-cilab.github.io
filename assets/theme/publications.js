
      document.querySelectorAll("#publications a[href]").forEach((link) => { if (new URL(link.href).origin !== window.location.origin) { link.target = "_blank"; link.rel = "noopener noreferrer"; } });
      const defaultPublicationFilters = { region: "international", type: ["conference", "journal", "preprint"], year: "all", venue: "all" };
      const publicationFilters = { ...defaultPublicationFilters, type: [...defaultPublicationFilters.type] }; let publicationSearchQuery = "";
      const publicationCards = Array.from(document.querySelectorAll(".publication-card"));
      const publicationCount = document.querySelector("#publication-count");
      const publicationFilterTotal = document.querySelector(".publication-filter-total");
      const filterButtons = Array.from(document.querySelectorAll("[data-filter-group]"));
      const venuePresets = Array.from(document.querySelectorAll("[data-venue-preset]"));
      const yearRangeSelects = Array.from(document.querySelectorAll("[data-year-range]"));
      const publicationYears = [...new Set(publicationCards.map(card => card.dataset.year))].sort((a, b) => a - b);
      const selectedYearList = document.querySelector("#selected-year-list");
      const keywordInput = document.querySelector("#publication-search");
      let rangeBounds = null;
      let scopeBeforeVenue = null;
      let publicationCopyTooltipTimer;
      function syncPublicationBadgeColors() { const classes = { International: "badge-region-international", Domestic: "badge-region-domestic", Book: "badge-type-book", Journal: "badge-type-journal", Conference: "badge-type-conference", Preprint: "badge-type-preprint", Workshop: "badge-type-workshop" }; document.querySelectorAll(".publication-title-row .pub-badge").forEach((badge) => { const className = classes[badge.textContent.trim()]; if (className) badge.classList.add(className); }); }
      function publicationTooltip() { let tooltip = document.querySelector(".publication-copy-tooltip"); if (!tooltip) { tooltip = document.createElement("div"); tooltip.className = "publication-copy-tooltip"; document.body.appendChild(tooltip); } return tooltip; }
      function positionPublicationTooltip(event) { const tooltip = publicationTooltip(); const x = event.clientX || (event.currentTarget.getBoundingClientRect().left + 12); const y = event.clientY || event.currentTarget.getBoundingClientRect().bottom; tooltip.style.left = x + 12 + "px"; tooltip.style.top = y + 12 + "px"; }
      function showPublicationCopyTooltip(event, text) { const tooltip = publicationTooltip(); tooltip.classList.remove("is-preview"); tooltip.textContent = text; positionPublicationTooltip(event); tooltip.classList.add("is-visible"); window.clearTimeout(publicationCopyTooltipTimer); publicationCopyTooltipTimer = window.setTimeout(() => tooltip.classList.remove("is-visible"), 1100); }
      function showPublicationBibtexPreview(event) { const tooltip = publicationTooltip(); tooltip.classList.add("is-preview"); tooltip.textContent = event.currentTarget.dataset.bibtex || ""; positionPublicationTooltip(event); tooltip.classList.add("is-visible"); }
      function hidePublicationBibtexPreview() { const tooltip = publicationTooltip(); if (tooltip.classList.contains("is-preview")) tooltip.classList.remove("is-visible"); }
      async function copyPublicationBibtex(event) { const text = event.currentTarget.dataset.bibtex || ""; try { if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text); else { const textarea = document.createElement("textarea"); textarea.value = text; textarea.setAttribute("readonly", ""); textarea.style.position = "fixed"; textarea.style.opacity = "0"; document.body.appendChild(textarea); textarea.select(); document.execCommand("copy"); textarea.remove(); } showPublicationCopyTooltip(event, "Copied!"); } catch (error) { showPublicationCopyTooltip(event, "Copy failed"); } }
      function publicationMetaText(card, label) { const span = Array.from(card.querySelectorAll(".publication-meta span")).find((item) => item.querySelector("b")?.textContent.trim() === label); if (!span) return ""; const clone = span.cloneNode(true); clone.querySelector("b")?.remove(); return clone.textContent.replace(/\s+/g, " ").trim(); }
      function publicationBibtexKey(card, title, authors, year) { const firstAuthor = (authors.split(" and ")[0] || "cilab").replace(/[^A-Za-z0-9]+/g, "").toLowerCase() || "cilab"; const firstTitleWord = (title.match(/[A-Za-z0-9]+/) || ["paper"])[0].toLowerCase(); return `${firstAuthor}${year}${firstTitleWord}`; }
      function publicationNameForBibtex(name) { if (name.includes(",")) return name; const parts = name.split(/\s+/).filter(Boolean); if (parts.length < 2) return name; const family = parts.pop(); return `${family}, ${parts.join(" ")}`; }
      function publicationAuthorsForBibtex(card) { return publicationMetaText(card, "Authors").replace(/\*/g, "").replace(/†/g, "").replace(/\band\b/g, ",").split(",").map((name) => name.trim()).filter(Boolean).map(publicationNameForBibtex).join(" and "); }
      function generatePublicationBibtex(card) { const title = card.querySelector("h3")?.textContent.trim() || "Untitled"; const year = card.dataset.year || ""; const venue = publicationMetaText(card, "Venue"); const authors = publicationAuthorsForBibtex(card); const doi = card.querySelector('.publication-meta a[href^="https://doi.org/"]')?.textContent.trim() || ""; const type = card.dataset.type === "journal" ? "article" : card.dataset.type === "book" ? "incollection" : card.dataset.type === "preprint" ? "misc" : "inproceedings"; const venueField = type === "article" ? "journal" : type === "incollection" ? "booktitle" : type === "misc" ? "howpublished" : "booktitle"; const fields = [["title", title], ["author", authors], [venueField, venue], ["year", year], ["doi", doi]].filter(([, value]) => value); return `@${type}{${publicationBibtexKey(card, title, authors, year)},\n${fields.map(([key, value]) => `  ${key}={${value}}`).join(",\n")}\n}`; }
      function addPublicationBibtexButtons() { publicationCards.forEach((card) => { if (publicationMetaText(card, "Note").toLowerCase().includes("non-archival")) { card.querySelectorAll("[data-bibtex]").forEach((button) => button.remove()); return; } if (card.querySelector("[data-bibtex]")) return; const body = card.querySelector(".publication-body"); if (!body) return; let actions = body.querySelector(".publication-actions"); if (!actions) { actions = document.createElement("div"); actions.className = "publication-actions"; body.appendChild(actions); } const button = document.createElement("button"); button.type = "button"; button.textContent = "Bib"; button.dataset.bibtex = generatePublicationBibtex(card); actions.appendChild(button); }); }
      function attachPublicationBibtexButtons() { document.querySelectorAll("[data-bibtex]").forEach((button) => { if (button.dataset.bibtexReady) return; button.dataset.bibtexReady = "true"; button.addEventListener("click", copyPublicationBibtex); button.addEventListener("mouseenter", showPublicationBibtexPreview); button.addEventListener("mousemove", positionPublicationTooltip); button.addEventListener("mouseleave", hidePublicationBibtexPreview); button.addEventListener("focus", showPublicationBibtexPreview); button.addEventListener("blur", hidePublicationBibtexPreview); }); }
      function exportPublicationBibtexFile(event) { const bibtex = publicationCards.filter((card) => !publicationMetaText(card, "Note").toLowerCase().includes("non-archival")).map((card) => card.querySelector("[data-bibtex]")?.dataset.bibtex || generatePublicationBibtex(card)).join("\n\n"); const blob = new Blob([bibtex + "\n"], { type: "text/x-bibtex;charset=utf-8" }); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = "cilab-publications.bib"; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url); if (event) showPublicationCopyTooltip(event, "Exported!"); }
      function filterMatches(card, group, value) {
        if (value === "all") return true;
        if (Array.isArray(value)) return value.some(item => filterMatches(card, group, item));
        if (group === "venue" && value === "preprint") return card.dataset.type === "preprint";
        if (group === "venue" && value === "others") return card.dataset.venueGroup === "others";
        return card.dataset[group] === value;
      }
      function publicationSearchTerms() { return publicationSearchQuery.split("|").map((term) => term.trim()).filter(Boolean); }
      function cardMatchesSearch(card) { const terms = publicationSearchTerms(); return !terms.length || terms.some((term) => card.textContent.toLowerCase().includes(term)); }
      function publicationMatches(card) {
        return Object.entries(publicationFilters).every(([group, value]) => filterMatches(card, group, value)) && cardMatchesSearch(card);
      }
      function updatePublicationYears() { document.querySelectorAll(".publication-year").forEach((yearHeading) => { const list = yearHeading.nextElementSibling; const hasVisible = list && list.querySelector(".publication-card:not(.is-hidden)"); yearHeading.classList.toggle("is-hidden", !hasVisible); }); }
      function markFilterButton(button, active) {
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      }
      function updateFilterButtons() {
        filterButtons.forEach((button) => {
          const current = publicationFilters[button.dataset.filterGroup];
          const values = button.dataset.filterValue.split(",");
          const selected = Array.isArray(current) ? current : [current];
          markFilterButton(button, values.every(value => selected.includes(value)));
        });
        const selected = selectedFilterValues(publicationFilters.venue);
        venuePresets.forEach((button) => {
          const keys = button.dataset.venuePreset.split(",");
          markFilterButton(button, keys.every(key => selected.includes(key)));
        });
      }
      function updateFacetCounts() {
        filterButtons.forEach(button => {
          const count = button.querySelector("b");
          if (!count) return;
          const group = button.dataset.filterGroup;
          const values = button.dataset.filterValue.split(",");
          const members = publicationCards.filter(card => filterMatches(card, group, values));
          const visible = members.filter(card => !card.classList.contains("is-hidden")).length;
          const total = members.length;
          count.title = `${visible} shown of ${total} publications`;
          count.innerHTML = `<span class="facet-count-current">${visible}</span><span class="facet-count-total">/${total}</span>`;
        });
      }
      function setPublicationFilters(nextFilters) {
        Object.assign(publicationFilters, nextFilters);
        rangeBounds = null;
        scopeBeforeVenue = null;
        publicationSearchQuery = "";
        keywordInput.value = "";
        refreshPublicationView();
      }
      function applyPublicationFilters() {
        let visible = 0;
        for (const card of publicationCards) {
          const matches = publicationMatches(card);
          card.classList.toggle("is-hidden", !matches);
          if (matches) visible++;
        }
        if (publicationCount) publicationCount.textContent = visible + " of " + publicationCards.length + " entries";
        publicationFilterTotal.textContent = "Filtered results: " + visible + " of " + publicationCards.length + " publications";
        document.querySelector("#publication-empty").hidden = visible > 0;
        updatePublicationYears();
        updateFilterButtons();
        updateFacetCounts();
        syncYearRangeControls();
      }
      function serializePublicationFilter(value) { return Array.isArray(value) ? value.join(",") : value; }
      function updatePublicationQuery() {
        const params = new URLSearchParams();
        const hasVenue = publicationFilters.venue !== "all";
        if (hasVenue || publicationFilters.region !== defaultPublicationFilters.region) params.set("region", publicationFilters.region);
        if (hasVenue || serializePublicationFilter(publicationFilters.type) !== defaultPublicationFilters.type.join(",")) {
          params.set("type", serializePublicationFilter(publicationFilters.type));
        }
        if (rangeBounds) {
          for (const [end, value] of Object.entries(rangeBounds)) {
            if (value !== "all") params.set(end, value);
          }
        } else if (publicationFilters.year !== "all") {
          params.set("year", serializePublicationFilter(publicationFilters.year));
        }
        if (hasVenue) params.set("venue", serializePublicationFilter(publicationFilters.venue));
        if (publicationSearchQuery) params.set("q", publicationSearchQuery);
        const query = params.toString();
        const nextUrl = `${window.location.pathname}${query ? "?" + query : ""}${window.location.hash}`;
        window.history.replaceState({ ...window.history.state, scopeBeforeVenue }, "", nextUrl);
      }
      function availableValues(group) { return new Set(["all", ...filterButtons.filter((button) => button.dataset.filterGroup === group).flatMap((button) => button.dataset.filterValue.split(",")), ...publicationCards.map(card => card.dataset[group]).filter(Boolean)]); }
      function selectedFilterValues(value) { if (value === "all") return []; return Array.isArray(value) ? value : [value]; }
      function valuesForVenue(venueFilter, group) { const venues = selectedFilterValues(venueFilter); return new Set(publicationCards.filter((card) => filterMatches(card, "venue", venues)).map((card) => card.dataset[group]).filter(Boolean)); }
      function syncFiltersToVenue() {
        if (publicationFilters.venue === "all") {
          if (scopeBeforeVenue) Object.assign(publicationFilters, scopeBeforeVenue);
          scopeBeforeVenue = null;
          return;
        }
        scopeBeforeVenue ??= { region: publicationFilters.region, type: publicationFilters.type };
        const regions = valuesForVenue(publicationFilters.venue, "region");
        publicationFilters.region = regions.size === 1 ? Array.from(regions)[0] : "all";
        const types = valuesForVenue(publicationFilters.venue, "type");
        publicationFilters.type = types.size ? Array.from(types) : "all";
      }
      function queryValues(params, group) { const raw = params.get(group); if (!raw) return null; const valid = availableValues(group); const values = raw.split(",").map((value) => value.trim()).filter((value) => value && valid.has(value)); return values.includes("all") ? "all" : values.length ? values : null; }
      function applyPublicationQueryFilters() {
        const params = new URLSearchParams(window.location.search);
        publicationFilters.venue = queryValues(params, "venue") || "all";
        if (publicationFilters.venue !== "all") {
          scopeBeforeVenue = window.history.state?.scopeBeforeVenue || null;
          syncFiltersToVenue();
        }
        const region = params.get("region");
        if (availableValues("region").has(region)) publicationFilters.region = region;
        publicationFilters.type = queryValues(params, "type") || publicationFilters.type;
        publicationFilters.year = queryValues(params, "year") || "all";
        const from = params.get("from"), to = params.get("to");
        if (publicationYears.includes(from) || publicationYears.includes(to)) {
          setYearRange(publicationYears.includes(from) ? from : "all", publicationYears.includes(to) ? to : "all");
        }
        publicationSearchQuery = (params.get("q") || "").trim().toLowerCase();
        keywordInput.value = publicationSearchQuery;
      }
      function setYearRange(from, to) {
        if (from !== "all" && to !== "all" && Number(from) > Number(to)) [from, to] = [to, from];
        rangeBounds = from === "all" && to === "all" ? null : { from, to };
        publicationFilters.year = rangeBounds
          ? publicationYears.filter(year => (from === "all" || Number(year) >= Number(from)) && (to === "all" || Number(year) <= Number(to)))
          : "all";
      }
      function closeYearRangeComboboxes(except) { document.querySelectorAll("[data-year-range-combobox]").forEach((wrapper) => { if (wrapper === except) return; wrapper.classList.remove("is-open"); wrapper.querySelector("[data-year-range-trigger]")?.setAttribute("aria-expanded", "false"); }); }
      function syncYearRangeComboboxes() { document.querySelectorAll("[data-year-range-combobox]").forEach((wrapper) => { const select = wrapper.querySelector("select[data-year-range]"); const trigger = wrapper.querySelector("[data-year-range-trigger]"); if (!select || !trigger) return; trigger.textContent = select.selectedOptions[0]?.textContent || "Any"; wrapper.querySelectorAll("[data-year-range-option]").forEach((option) => { option.setAttribute("aria-selected", option.dataset.yearRangeOption === select.value ? "true" : "false"); }); }); }
      function enhanceYearRangeSelects() {
        yearRangeSelects.forEach((select, index) => {
          if (select.dataset.yearRangeEnhanced) return;
          select.dataset.yearRangeEnhanced = "true";
          const range = select.dataset.yearRange;
          const wrapper = document.createElement("span");
          wrapper.className = "year-range-combobox";
          wrapper.dataset.yearRangeCombobox = range;
          select.before(wrapper);
          wrapper.appendChild(select);
          select.classList.add("year-range-native-select");
          select.tabIndex = -1;
          select.setAttribute("aria-hidden", "true");
          const trigger = document.createElement("button");
          trigger.type = "button";
          trigger.className = "year-range-trigger";
          trigger.dataset.yearRangeTrigger = range;
          trigger.setAttribute("aria-haspopup", "listbox");
          trigger.setAttribute("aria-expanded", "false");
          trigger.setAttribute("aria-label", `${range === "from" ? "From" : "To"} publication year`);
          const list = document.createElement("span");
          list.className = "year-range-options";
          list.id = `year-range-options-${range}-${index}`;
          list.dataset.yearRangeOptions = range;
          list.setAttribute("role", "listbox");
          trigger.setAttribute("aria-controls", list.id);
          Array.from(select.options).forEach((sourceOption) => {
            const option = document.createElement("button");
            option.type = "button";
            option.className = "year-range-option";
            option.dataset.yearRangeOption = sourceOption.value;
            option.setAttribute("role", "option");
            option.tabIndex = -1;
            option.textContent = sourceOption.textContent;
            option.addEventListener("click", () => { select.value = sourceOption.value; select.dispatchEvent(new Event("change", { bubbles: true })); closeYearRangeComboboxes(); trigger.focus(); });
            option.addEventListener("keydown", (event) => { const options = Array.from(list.querySelectorAll("[data-year-range-option]")); const current = options.indexOf(option); if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); const direction = event.key === "ArrowDown" ? 1 : -1; options[(current + direction + options.length) % options.length]?.focus(); } else if (event.key === "Home" || event.key === "End") { event.preventDefault(); options[event.key === "Home" ? 0 : options.length - 1]?.focus(); } else if (event.key === "Escape") { event.preventDefault(); closeYearRangeComboboxes(); trigger.focus(); } });
            list.appendChild(option);
          });
          trigger.addEventListener("click", () => { const opening = !wrapper.classList.contains("is-open"); closeYearRangeComboboxes(opening ? wrapper : null); wrapper.classList.toggle("is-open", opening); trigger.setAttribute("aria-expanded", opening ? "true" : "false"); if (opening) { const selected = list.querySelector('[aria-selected="true"]') || list.querySelector("[data-year-range-option]"); selected?.focus(); selected?.scrollIntoView({ block: "nearest" }); } });
          trigger.addEventListener("keydown", (event) => { if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return; event.preventDefault(); if (!wrapper.classList.contains("is-open")) trigger.click(); });
          wrapper.append(trigger, list);
        });
        document.addEventListener("click", (event) => { if (!event.target.closest("[data-year-range-combobox]")) closeYearRangeComboboxes(); });
        syncYearRangeComboboxes();
      }
      function syncYearRangeControls() {
        const selected = selectedFilterValues(publicationFilters.year);
        const years = publicationYears.filter(year => selected.includes(year));
        const bounds = rangeBounds || { from: years[0] || "all", to: years.at(-1) || "all" };
        for (const select of yearRangeSelects) select.value = bounds[select.dataset.yearRange];
        const hasGaps = !rangeBounds && years.length > 1 && publicationYears.indexOf(bounds.to) - publicationYears.indexOf(bounds.from) + 1 > years.length;
        selectedYearList.hidden = !hasGaps;
        selectedYearList.textContent = selectedYearList.hidden ? "" : "Selected years: " + years.join(", ");
        syncYearRangeComboboxes();
      }
      function refreshPublicationView() {
        applyPublicationFilters();
        updatePublicationQuery();
      }
      function togglePublicationMultiFilter(group, value) {
        if (value === "all") { publicationFilters[group] = "all"; return; }
        const selected = new Set(selectedFilterValues(publicationFilters[group]));
        const values = value.split(",");
        const remove = values.every(item => selected.has(item));
        for (const item of values) {
          if (remove) selected.delete(item);
          else selected.add(item);
        }
        publicationFilters[group] = selected.size ? Array.from(selected) : "all";
      }
      function toggleVenues(values) {
        togglePublicationMultiFilter("venue", values);
        syncFiltersToVenue();
        refreshPublicationView();
      }
      venuePresets.forEach(button => button.addEventListener("click", () => toggleVenues(button.dataset.venuePreset)));
      filterButtons.forEach(button => button.addEventListener("click", () => {
        const {filterGroup: group, filterValue: value} = button.dataset;
        if (group === "venue") {
          toggleVenues(value);
          return;
        }
        if (group === "region") publicationFilters[group] = value;
        else togglePublicationMultiFilter(group, value);
        if (group === "year") rangeBounds = null;
        else if (scopeBeforeVenue) scopeBeforeVenue[group] = publicationFilters[group];
        refreshPublicationView();
      }));
      yearRangeSelects.forEach(select => select.addEventListener("change", () => {
        const bounds = Object.fromEntries(yearRangeSelects.map(control => [control.dataset.yearRange, control.value]));
        setYearRange(bounds.from, bounds.to);
        refreshPublicationView();
      }));
      addPublicationBibtexButtons(); attachPublicationBibtexButtons();
      document.querySelectorAll("[data-filter-preset]").forEach((button) => { button.addEventListener("click", () => { const preset = button.dataset.filterPreset; button.classList.add("is-pressed"); window.setTimeout(() => button.classList.remove("is-pressed"), 180); setPublicationFilters(preset === "all" ? { region: "all", type: "all", year: "all", venue: "all" } : defaultPublicationFilters); }); });
      document.querySelector("[data-export-bib]")?.addEventListener("click", exportPublicationBibtexFile);
      keywordInput.addEventListener("input", () => {
        publicationSearchQuery = keywordInput.value.trim().toLowerCase();
        refreshPublicationView();
      });
      enhanceYearRangeSelects();
      syncPublicationBadgeColors();
      applyPublicationQueryFilters();
      applyPublicationFilters();
