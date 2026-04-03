(function () {
    "use strict";

    var CM = window.CodeMirrorBundle;

    function initCodeMirror(textarea) {
        if (textarea._cmInitialized) return;
        textarea._cmInitialized = true;

        var config = {};
        try {
            config = JSON.parse(textarea.getAttribute("data-codemirror-config") || "{}");
        } catch (e) {
            // ignore parse errors
        }

        // Determine language extension
        var langExt = [];
        var lang = config.language || "html";
        if (lang === "html" && CM.html) {
            langExt.push(CM.html());
        } else if (lang === "css" && CM.css) {
            langExt.push(CM.css());
        } else if (lang === "javascript" && CM.javascript) {
            langExt.push(CM.javascript());
        }

        // Create wrapper div
        var wrap = document.createElement("div");
        wrap.className = "codemirror-editor-wrap";
        textarea.parentNode.insertBefore(wrap, textarea.nextSibling);

        // Hide textarea
        textarea.style.display = "none";

        // Build extensions
        var extensions = [CM.basicSetup].concat(langExt);

        // Sync changes back to textarea
        extensions.push(
            CM.EditorView.updateListener.of(function (update) {
                if (update.docChanged) {
                    textarea.value = update.state.doc.toString();
                }
            })
        );

        // Create editor
        var view = new CM.EditorView({
            state: CM.EditorState.create({
                doc: textarea.value,
                extensions: extensions,
            }),
            parent: wrap,
        });

        textarea._cmView = view;
    }

    function initAll() {
        var textareas = document.querySelectorAll(".codemirror-editor-textarea");
        for (var i = 0; i < textareas.length; i++) {
            initCodeMirror(textareas[i]);
        }
    }

    // Initialize on DOM ready
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initAll);
    } else {
        initAll();
    }

    // Support Django admin inline formset additions
    document.addEventListener("formset:added", function (event) {
        var row = event.target;
        var textareas = row.querySelectorAll(".codemirror-editor-textarea");
        for (var i = 0; i < textareas.length; i++) {
            // Reset the initialized flag for cloned elements
            textareas[i]._cmInitialized = false;
            // Remove any cloned CM wrapper
            var nextSib = textareas[i].nextElementSibling;
            if (nextSib && nextSib.classList.contains("codemirror-editor-wrap")) {
                nextSib.remove();
            }
            textareas[i].style.display = "";
            initCodeMirror(textareas[i]);
        }
    });

    // content-editor activate/deactivate support
    document.addEventListener("content-editor:activate", function (event) {
        var textareas = event.target.querySelectorAll(".codemirror-editor-textarea");
        for (var i = 0; i < textareas.length; i++) {
            if (!textareas[i]._cmInitialized) {
                initCodeMirror(textareas[i]);
            } else if (textareas[i]._cmView) {
                textareas[i]._cmView.requestMeasure();
            }
        }
    });
})();
