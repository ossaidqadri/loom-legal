import { e as createComponent, f as createAstro, k as renderComponent, o as renderScript, r as renderTemplate, m as maybeRenderHead } from '../../chunks/astro/server_IaJ2Mtfa.mjs';
import 'kleur/colors';
import { jsxs, jsx, Fragment as Fragment$1 } from 'react/jsx-runtime';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import { Undo, Redo, Heading1, Heading2, Bold, Italic, Underline as Underline$1, Strikethrough, Code, List, ListOrdered, Quote, Table as Table$1, Trash2 } from 'lucide-react';
import ListItem from '@tiptap/extension-list-item';
import { Extension, Node, callOrReturn, getExtensionField, mergeAttributes, findParentNodeClosestToPos } from '@tiptap/core';
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state';
import { DecorationSet, Decoration } from '@tiptap/pm/view';
import { columnResizing, tableEditing, CellSelection, fixTables, goToNextCell, setCellAttr, mergeCells, splitCell, toggleHeaderCell, toggleHeader, deleteTable, deleteRow, addRowAfter, addRowBefore, deleteColumn, addColumnAfter, addColumnBefore } from '@tiptap/pm/tables';
import { B as Button } from '../../chunks/button_BsnSGHYh.mjs';
import { useState, Fragment } from 'react';
import { Collaboration } from '@tiptap/extension-collaboration';
import '@tiptap/extension-collaboration-caret';
import * as Y from 'yjs';
import { atom, computed } from 'nanostores';
import { HocuspocusProvider } from '@hocuspocus/provider';
import { $ as $$DashboardLayout } from '../../chunks/DashboardLayout_wdPe-rix.mjs';
export { renderers } from '../../renderers.mjs';

const page_count_meta_key = "PAGE_COUNT_META_KEY";
const PaginationPlus = Extension.create({
    name: "PaginationPlus",
    addOptions() {
        return {
            pageHeight: 800,
            pageGap: 50,
            pageGapBorderSize: 1,
            pageBreakBackground: "#ffffff",
            pageHeaderHeight: 30,
            pageFooterHeight: 30,
            footerRight: "{page}",
            footerLeft: "",
            headerRight: "",
            headerLeft: "",
            marginTop: 20,
            marginBottom: 20,
            marginLeft: 50,
            marginRight: 50,
            contentMarginTop: 10,
            contentMarginBottom: 10,
        };
    },
    onCreate() {
        const targetNode = this.editor.view.dom;
        targetNode.classList.add("rm-with-pagination");
        targetNode.style.marginLeft = this.options.marginLeft + "px";
        targetNode.style.marginRight = this.options.marginRight + "px";
        const config = { attributes: true };
        const headerFooterHeight = this.options.pageHeaderHeight + this.options.pageFooterHeight;
        const _pageHeight = this.options.pageHeight - headerFooterHeight;
        const style = document.createElement("style");
        style.dataset.rmPaginationStyle = "";
        style.textContent = `
      .rm-with-pagination {
        counter-reset: page-number;
      }
      .rm-with-pagination .rm-page-footer {
        counter-increment: page-number;
        margin-bottom: ${this.options.marginBottom}px;
      }
      .rm-with-pagination .rm-page-break:last-child .rm-pagination-gap {
        display: none;
      }
      .rm-with-pagination .rm-page-break:last-child .rm-page-header {
        display: none;
      }
      
      .rm-with-pagination table tr td,
      .rm-with-pagination table tr th {
        word-break: break-all;
      }
      .rm-with-pagination table > tr {
        display: grid;
        min-width: 100%;
      }
      .rm-with-pagination table {
        border-collapse: collapse;
        width: 100%;
        display: contents;
      }
      .rm-with-pagination table tbody{
        display: table;
        max-height: 300px;
        overflow-y: auto;
      }
      .rm-with-pagination table tbody > tr{
        display: table-row !important;
      }
      .rm-with-pagination p:has(br.ProseMirror-trailingBreak:only-child) {
        display: table;
        width: 100%;
      }
      .rm-with-pagination .table-row-group {
        max-height: ${_pageHeight}px;
        overflow-y: auto;
        width: 100%;
      }
      .rm-with-pagination .rm-page-footer-left,
      .rm-with-pagination .rm-page-footer-right,
      .rm-with-pagination .rm-page-header-left,
      .rm-with-pagination .rm-page-header-right {
        display: inline-block;
      }
      
      .rm-with-pagination .rm-page-header-left,
      .rm-with-pagination .rm-page-footer-left{
        float: left;
        margin-left: ${this.options.marginLeft}px;
      }
      .rm-with-pagination .rm-page-header-right,
      .rm-with-pagination .rm-page-footer-right{
        float: right;
        margin-right: ${this.options.marginRight}px;
      }
      .rm-with-pagination .rm-page-number::before {
        content: counter(page-number);
      }
      .rm-with-pagination .rm-first-page-header{
        display: inline-flex;
        justify-content: space-between;
        width: 100%;
      }
      .rm-with-pagination .rm-page-header,
      .rm-with-pagination .rm-first-page-header{
        margin-bottom: ${this.options.contentMarginTop}px !important;
        margin-top: ${this.options.marginTop}px !important;
      }
      .rm-with-pagination .rm-page-footer{
        margin-top: ${this.options.contentMarginBottom}px !important;
        margin-bottom: ${this.options.marginBottom}px !important;
      }
    `;
        document.head.appendChild(style);
        const refreshPage = (targetNode) => {
            var _a;
            const paginationElement = targetNode.querySelector("[data-rm-pagination]");
            if (paginationElement) {
                const lastPageBreak = (_a = paginationElement.lastElementChild) === null || _a === void 0 ? void 0 : _a.querySelector(".breaker");
                if (lastPageBreak) {
                    const minHeight = lastPageBreak.offsetTop + lastPageBreak.offsetHeight;
                    targetNode.style.minHeight = `${minHeight}px`;
                }
            }
        };
        const callback = (mutationList) => {
            if (mutationList.length > 0 && mutationList[0].target) {
                const _target = mutationList[0].target;
                if (_target.classList.contains("rm-with-pagination")) {
                    const currentPageCount = getExistingPageCount(this.editor.view);
                    const pageCount = calculatePageCount(this.editor.view, this.options);
                    if (currentPageCount !== pageCount) {
                        const tr = this.editor.view.state.tr.setMeta(page_count_meta_key, Date.now());
                        this.editor.view.dispatch(tr);
                    }
                    refreshPage(_target);
                }
            }
        };
        const observer = new MutationObserver(callback);
        observer.observe(targetNode, config);
        refreshPage(targetNode);
    },
    addProseMirrorPlugins() {
        const pageOptions = this.options;
        const editor = this.editor;
        return [
            new Plugin({
                key: new PluginKey("pagination"),
                state: {
                    init(_, state) {
                        const widgetList = createDecoration(state, pageOptions);
                        return DecorationSet.create(state.doc, widgetList);
                    },
                    apply(tr, oldDeco, oldState, newState) {
                        const pageCount = calculatePageCount(editor.view, pageOptions);
                        const currentPageCount = getExistingPageCount(editor.view);
                        if ((pageCount > 1 ? pageCount : 1) !== currentPageCount) {
                            const widgetList = createDecoration(newState, pageOptions);
                            return DecorationSet.create(newState.doc, [...widgetList]);
                        }
                        return oldDeco;
                    },
                },
                props: {
                    decorations(state) {
                        return this.getState(state);
                    },
                },
            }),
        ];
    },
});
const getExistingPageCount = (view) => {
    const editorDom = view.dom;
    const paginationElement = editorDom.querySelector("[data-rm-pagination]");
    if (paginationElement) {
        return paginationElement.children.length;
    }
    return 0;
};
const calculatePageCount = (view, pageOptions) => {
    var _a;
    const editorDom = view.dom;
    const _pageHeaderHeight = pageOptions.pageHeaderHeight + pageOptions.contentMarginTop + pageOptions.marginTop;
    const _pageFooterHeight = pageOptions.pageFooterHeight + pageOptions.contentMarginBottom + pageOptions.marginBottom;
    const pageContentAreaHeight = pageOptions.pageHeight - _pageHeaderHeight - _pageFooterHeight;
    const paginationElement = editorDom.querySelector("[data-rm-pagination]");
    const currentPageCount = getExistingPageCount(view);
    if (paginationElement) {
        const lastElementOfEditor = editorDom.lastElementChild;
        const lastPageBreak = (_a = paginationElement.lastElementChild) === null || _a === void 0 ? void 0 : _a.querySelector(".breaker");
        if (lastElementOfEditor && lastPageBreak) {
            const lastPageGap = lastElementOfEditor.getBoundingClientRect().bottom -
                lastPageBreak.getBoundingClientRect().bottom;
            if (lastPageGap > 0) {
                const addPage = Math.ceil(lastPageGap / pageContentAreaHeight);
                return currentPageCount + addPage;
            }
            else {
                const lpFrom = -10;
                const lpTo = -(pageOptions.pageHeight - 10);
                if (lastPageGap > lpTo && lastPageGap < lpFrom) {
                    return currentPageCount;
                }
                else if (lastPageGap < lpTo) {
                    const pageHeightOnRemove = pageOptions.pageHeight + pageOptions.pageGap;
                    const removePage = Math.floor(lastPageGap / pageHeightOnRemove);
                    return currentPageCount + removePage;
                }
                else {
                    return currentPageCount;
                }
            }
        }
        return 1;
    }
    else {
        const editorHeight = editorDom.scrollHeight;
        const pageCount = Math.ceil(editorHeight / pageContentAreaHeight);
        return pageCount <= 0 ? 1 : pageCount;
    }
};
function createDecoration(state, pageOptions, isInitial = false) {
    const pageWidget = Decoration.widget(0, (view) => {
        const _pageGap = pageOptions.pageGap;
        const _pageHeaderHeight = (pageOptions.pageHeaderHeight + pageOptions.contentMarginTop + pageOptions.marginTop);
        const _pageFooterHeight = (pageOptions.pageFooterHeight + pageOptions.contentMarginBottom + pageOptions.marginBottom);
        const _pageHeight = pageOptions.pageHeight - _pageHeaderHeight - _pageFooterHeight;
        const _pageBreakBackground = pageOptions.pageBreakBackground;
        const el = document.createElement("div");
        el.dataset.rmPagination = "true";
        const pageBreakDefinition = ({ firstPage = false, }) => {
            const pageContainer = document.createElement("div");
            pageContainer.classList.add("rm-page-break");
            const page = document.createElement("div");
            page.classList.add("page");
            page.style.position = "relative";
            page.style.float = "left";
            page.style.clear = "both";
            page.style.marginTop = firstPage
                ? `calc(${_pageHeaderHeight}px + ${_pageHeight}px)`
                : _pageHeight + "px";
            const pageBreak = document.createElement("div");
            pageBreak.classList.add("breaker");
            pageBreak.style.width = `calc(100% + ${pageOptions.marginLeft}px + ${pageOptions.marginRight}px)`;
            pageBreak.style.marginLeft = `-${pageOptions.marginLeft}px`;
            pageBreak.style.marginRight = `-${pageOptions.marginRight}px`;
            pageBreak.style.position = "relative";
            pageBreak.style.float = "left";
            pageBreak.style.clear = "both";
            pageBreak.style.left = `0px`;
            pageBreak.style.right = `0px`;
            pageBreak.style.zIndex = "2";
            const pageFooter = document.createElement("div");
            pageFooter.classList.add("rm-page-footer");
            pageFooter.style.height = pageOptions.pageFooterHeight + "px";
            pageFooter.style.overflow = "hidden";
            const footerRight = pageOptions.footerRight.replace("{page}", `<span class="rm-page-number"></span>`);
            const footerLeft = pageOptions.footerLeft.replace("{page}", `<span class="rm-page-number"></span>`);
            const pageFooterLeft = document.createElement("div");
            pageFooterLeft.classList.add("rm-page-footer-left");
            pageFooterLeft.innerHTML = footerLeft;
            const pageFooterRight = document.createElement("div");
            pageFooterRight.classList.add("rm-page-footer-right");
            pageFooterRight.innerHTML = footerRight;
            pageFooter.append(pageFooterLeft);
            pageFooter.append(pageFooterRight);
            const pageSpace = document.createElement("div");
            pageSpace.classList.add("rm-pagination-gap");
            pageSpace.style.height = _pageGap + "px";
            pageSpace.style.borderLeft = "1px solid";
            pageSpace.style.borderRight = "1px solid";
            pageSpace.style.position = "relative";
            pageSpace.style.setProperty("width", "calc(100% + 2px)", "important");
            pageSpace.style.left = "-1px";
            pageSpace.style.backgroundColor = _pageBreakBackground;
            pageSpace.style.borderLeftColor = _pageBreakBackground;
            pageSpace.style.borderRightColor = _pageBreakBackground;
            const pageHeader = document.createElement("div");
            pageHeader.classList.add("rm-page-header");
            pageHeader.style.height = pageOptions.pageHeaderHeight + "px";
            pageHeader.style.overflow = "hidden";
            const pageHeaderLeft = document.createElement("div");
            pageHeaderLeft.classList.add("rm-page-header-left");
            pageHeaderLeft.innerHTML = pageOptions.headerLeft;
            const pageHeaderRight = document.createElement("div");
            pageHeaderRight.classList.add("rm-page-header-right");
            pageHeaderRight.innerHTML = pageOptions.headerRight;
            pageHeader.append(pageHeaderLeft, pageHeaderRight);
            pageBreak.append(pageFooter, pageSpace, pageHeader);
            pageContainer.append(page, pageBreak);
            return pageContainer;
        };
        const page = pageBreakDefinition({ firstPage: false });
        const firstPage = pageBreakDefinition({
            firstPage: true,
        });
        const fragment = document.createDocumentFragment();
        const pageCount = calculatePageCount(view, pageOptions);
        for (let i = 0; i < pageCount; i++) {
            if (i === 0) {
                fragment.appendChild(firstPage.cloneNode(true));
            }
            else {
                fragment.appendChild(page.cloneNode(true));
            }
        }
        el.append(fragment);
        el.id = "pages";
        return el;
    }, { side: -1 });
    const firstHeaderWidget = Decoration.widget(0, () => {
        const el = document.createElement("div");
        el.style.position = "relative";
        el.classList.add("rm-first-page-header");
        const pageHeaderLeft = document.createElement("div");
        pageHeaderLeft.classList.add("rm-first-page-header-left");
        pageHeaderLeft.innerHTML = pageOptions.headerLeft;
        el.append(pageHeaderLeft);
        const pageHeaderRight = document.createElement("div");
        pageHeaderRight.classList.add("rm-first-page-header-right");
        pageHeaderRight.innerHTML = pageOptions.headerRight;
        el.append(pageHeaderRight);
        el.style.height = `${pageOptions.pageHeaderHeight}px`;
        el.style.overflow = "hidden";
        return el;
    }, { side: -1 });
    return !isInitial ? [pageWidget, firstHeaderWidget] : [pageWidget];
}

function getColStyleDeclaration(minWidth, width) {
    if (width) {
        // apply the stored width unless it is below the configured minimum cell width
        return ['width', `${Math.max(width, minWidth)}px`];
    }
    // set the minimum with on the column if it has no stored width
    return ['min-width', `${minWidth}px`];
}

function updateColumns(node, colgroup, // <colgroup> has the same prototype as <col>
table, cellMinWidth, overrideCol, overrideValue) {
    var _a;
    let totalWidth = 0;
    let fixedWidth = true;
    let nextDOM = colgroup.firstChild;
    const row = node.firstChild;
    if (row !== null) {
        for (let i = 0, col = 0; i < row.childCount; i += 1) {
            const { colspan, colwidth } = row.child(i).attrs;
            for (let j = 0; j < colspan; j += 1, col += 1) {
                const hasWidth = overrideCol === col ? overrideValue : (colwidth && colwidth[j]);
                const cssWidth = hasWidth ? `${hasWidth}px` : '';
                totalWidth += hasWidth || cellMinWidth;
                if (!hasWidth) {
                    fixedWidth = false;
                }
                if (!nextDOM) {
                    const colElement = document.createElement('col');
                    const [propertyKey, propertyValue] = getColStyleDeclaration(cellMinWidth, hasWidth);
                    colElement.style.setProperty(propertyKey, propertyValue);
                    colgroup.appendChild(colElement);
                }
                else {
                    if (nextDOM.style.width !== cssWidth) {
                        const [propertyKey, propertyValue] = getColStyleDeclaration(cellMinWidth, hasWidth);
                        nextDOM.style.setProperty(propertyKey, propertyValue);
                    }
                    nextDOM = nextDOM.nextSibling;
                }
            }
        }
    }
    while (nextDOM) {
        const after = nextDOM.nextSibling;
        (_a = nextDOM.parentNode) === null || _a === void 0 ? void 0 : _a.removeChild(nextDOM);
        nextDOM = after;
    }
    if (fixedWidth) {
        table.style.width = `${totalWidth}px`;
        table.style.minWidth = '';
    }
    else {
        table.style.width = '';
        table.style.minWidth = `${totalWidth}px`;
    }
}
class TableView {
    constructor(node, cellMinWidth) {
        this.node = node;
        this.cellMinWidth = cellMinWidth;
        this.dom = document.createElement('div');
        this.dom.className = 'tableWrapper';
        this.table = this.dom.appendChild(document.createElement('table'));
        this.colgroup = this.table.appendChild(document.createElement('colgroup'));
        updateColumns(node, this.colgroup, this.table, cellMinWidth);
        this.contentDOM = this.table.appendChild(document.createElement('tbody'));
    }
    update(node) {
        if (node.type !== this.node.type) {
            return false;
        }
        this.node = node;
        updateColumns(node, this.colgroup, this.table, this.cellMinWidth);
        return true;
    }
    ignoreMutation(mutation) {
        return (mutation.type === 'attributes'
            && (mutation.target === this.table || this.colgroup.contains(mutation.target)));
    }
}

function createColGroup(node, cellMinWidth, overrideCol, overrideValue) {
    let totalWidth = 0;
    let fixedWidth = true;
    const cols = [];
    const row = node.firstChild;
    if (!row) {
        return {};
    }
    for (let i = 0, col = 0; i < row.childCount; i += 1) {
        const { colspan, colwidth } = row.child(i).attrs;
        for (let j = 0; j < colspan; j += 1, col += 1) {
            const hasWidth = overrideCol === col ? overrideValue : colwidth && colwidth[j];
            totalWidth += hasWidth || cellMinWidth;
            if (!hasWidth) {
                fixedWidth = false;
            }
            const [property, value] = getColStyleDeclaration(cellMinWidth, hasWidth);
            cols.push([
                'col',
                { style: `${property}: ${value}` },
            ]);
        }
    }
    const tableWidth = fixedWidth ? `${totalWidth}px` : '';
    const tableMinWidth = fixedWidth ? '' : `${totalWidth}px`;
    const colgroup = ['colgroup', {}, ...cols];
    return { colgroup, tableWidth, tableMinWidth };
}

function createCell(cellType, cellContent) {
    return cellType.createAndFill();
}

function getTableNodeTypes(schema) {
    if (schema.cached.tableNodeTypes) {
        return schema.cached.tableNodeTypes;
    }
    const roles = {};
    Object.keys(schema.nodes).forEach(type => {
        const nodeType = schema.nodes[type];
        if (nodeType.spec.tableRole) {
            roles[nodeType.spec.tableRole] = nodeType;
        }
    });
    schema.cached.tableNodeTypes = roles;
    return roles;
}

function createTable(schema, rowsCount, colsCount, withHeaderRow, cellContent) {
    const types = getTableNodeTypes(schema);
    const headerCells = [];
    const cells = [];
    for (let index = 0; index < colsCount; index += 1) {
        const cell = createCell(types.cell);
        if (cell) {
            cells.push(cell);
        }
        if (withHeaderRow) {
            const headerCell = createCell(types.header_cell);
            if (headerCell) {
                headerCells.push(headerCell);
            }
        }
    }
    const rows = [];
    for (let index = 0; index < rowsCount; index += 1) {
        rows.push(types.row.createChecked(null, withHeaderRow && index === 0 ? headerCells : cells));
    }
    return types.table.createChecked(null, rows);
}

function isCellSelection(value) {
    return value instanceof CellSelection;
}

const deleteTableWhenAllCellsSelected = ({ editor }) => {
    const { selection } = editor.state;
    if (!isCellSelection(selection)) {
        return false;
    }
    let cellCount = 0;
    const table = findParentNodeClosestToPos(selection.ranges[0].$from, node => {
        return node.type.name === 'table';
    });
    table === null || table === void 0 ? void 0 : table.node.descendants(node => {
        if (node.type.name === 'table') {
            return false;
        }
        if (['tableCell', 'tableHeader'].includes(node.type.name)) {
            cellCount += 1;
        }
    });
    const allCellsSelected = cellCount === selection.ranges.length;
    if (!allCellsSelected) {
        return false;
    }
    editor.commands.deleteTable();
    return true;
};

/**
 * This extension allows you to create tables.
 * @see https://www.tiptap.dev/api/nodes/table
 */
const Table = Node.create({
    name: 'table',
    // @ts-ignore
    addOptions() {
        return {
            HTMLAttributes: {},
            resizable: false,
            handleWidth: 5,
            cellMinWidth: 25,
            // TODO: fix
            View: TableView,
            lastColumnResizable: true,
            allowTableNodeSelection: false,
        };
    },
    content: 'tableRow+',
    tableRole: 'table',
    isolating: true,
    group: 'block',
    parseHTML() {
        return [{ tag: 'table' }];
    },
    renderHTML({ node, HTMLAttributes }) {
        const { colgroup, tableWidth, tableMinWidth } = createColGroup(node, this.options.cellMinWidth);
        const table = [
            'table',
            mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
                style: tableWidth
                    ? `width: ${tableWidth}`
                    : `min-width: ${tableMinWidth}`,
            }),
            colgroup,
            ['tbody', 0],
        ];
        return table;
    },
    addCommands() {
        return {
            insertTable: ({ rows = 3, cols = 3, withHeaderRow = true } = {}) => ({ tr, dispatch, editor }) => {
                const node = createTable(editor.schema, rows, cols, withHeaderRow);
                if (dispatch) {
                    const offset = tr.selection.from + 1;
                    tr.replaceSelectionWith(node)
                        .scrollIntoView()
                        .setSelection(TextSelection.near(tr.doc.resolve(offset)));
                }
                return true;
            },
            addColumnBefore: () => ({ state, dispatch }) => {
                return addColumnBefore(state, dispatch);
            },
            addColumnAfter: () => ({ state, dispatch }) => {
                return addColumnAfter(state, dispatch);
            },
            deleteColumn: () => ({ state, dispatch }) => {
                return deleteColumn(state, dispatch);
            },
            addRowBefore: () => ({ state, dispatch }) => {
                return addRowBefore(state, dispatch);
            },
            addRowAfter: () => ({ state, dispatch }) => {
                return addRowAfter(state, dispatch);
            },
            deleteRow: () => ({ state, dispatch }) => {
                return deleteRow(state, dispatch);
            },
            deleteTable: () => ({ state, dispatch }) => {
                return deleteTable(state, dispatch);
            },
            mergeCells: () => ({ state, dispatch }) => {
                return mergeCells(state, dispatch);
            },
            splitCell: () => ({ state, dispatch }) => {
                return splitCell(state, dispatch);
            },
            toggleHeaderColumn: () => ({ state, dispatch }) => {
                return toggleHeader('column')(state, dispatch);
            },
            toggleHeaderRow: () => ({ state, dispatch }) => {
                return toggleHeader('row')(state, dispatch);
            },
            toggleHeaderCell: () => ({ state, dispatch }) => {
                return toggleHeaderCell(state, dispatch);
            },
            mergeOrSplit: () => ({ state, dispatch }) => {
                if (mergeCells(state, dispatch)) {
                    return true;
                }
                return splitCell(state, dispatch);
            },
            setCellAttribute: (name, value) => ({ state, dispatch }) => {
                return setCellAttr(name, value)(state, dispatch);
            },
            goToNextCell: () => ({ state, dispatch }) => {
                return goToNextCell(1)(state, dispatch);
            },
            goToPreviousCell: () => ({ state, dispatch }) => {
                return goToNextCell(-1)(state, dispatch);
            },
            fixTables: () => ({ state, dispatch }) => {
                if (dispatch) {
                    fixTables(state);
                }
                return true;
            },
            setCellSelection: position => ({ tr, dispatch }) => {
                if (dispatch) {
                    const selection = CellSelection.create(tr.doc, position.anchorCell, position.headCell);
                    // @ts-ignore
                    tr.setSelection(selection);
                }
                return true;
            },
        };
    },
    addKeyboardShortcuts() {
        return {
            Tab: () => {
                if (this.editor.commands.goToNextCell()) {
                    return true;
                }
                if (!this.editor.can().addRowAfter()) {
                    return false;
                }
                return this.editor.chain().addRowAfter().goToNextCell().run();
            },
            'Shift-Tab': () => this.editor.commands.goToPreviousCell(),
            Backspace: deleteTableWhenAllCellsSelected,
            'Mod-Backspace': deleteTableWhenAllCellsSelected,
            Delete: deleteTableWhenAllCellsSelected,
            'Mod-Delete': deleteTableWhenAllCellsSelected,
        };
    },
    addProseMirrorPlugins() {
        const isResizable = this.options.resizable && this.editor.isEditable;
        return [
            ...(isResizable
                ? [
                    columnResizing({
                        handleWidth: this.options.handleWidth,
                        cellMinWidth: this.options.cellMinWidth,
                        defaultCellMinWidth: this.options.cellMinWidth,
                        View: this.options.View,
                        lastColumnResizable: this.options.lastColumnResizable,
                    }),
                ]
                : []),
            tableEditing({
                allowTableNodeSelection: this.options.allowTableNodeSelection,
            }),
        ];
    },
    extendNodeSchema(extension) {
        const context = {
            name: extension.name,
            options: extension.options,
            storage: extension.storage,
        };
        return {
            tableRole: callOrReturn(getExtensionField(extension, 'tableRole', context)),
        };
    },
});

const TableRowGroup = Node.create({
    name: "tableRowGroup",
    group: "tableRowGroup",
    content: "tableRow+",
    tableRole: "table",
    parseHTML() {
        return [
            {
                tag: "tbody",
            },
        ];
    },
    addNodeView() {
        return ({ node }) => {
            const dom = document.createElement("div");
            dom.classList.add("table-row-group");
            const tbody = document.createElement("tbody");
            dom.appendChild(tbody);
            return { dom, contentDOM: tbody };
        };
    },
    renderHTML() {
        const table = ["tbody", {}, 0];
        return table;
    },
    addProseMirrorPlugins() {
        const { editor } = this;
        return [
            new Plugin({
                key: new PluginKey("tableRowGroupKey"),
                appendTransaction(_, oldState, newState) {
                    const { doc, tr } = newState;
                    let modified = false;
                    doc.descendants((tableNode, pos) => {
                        if (tableNode.type.name !== "table")
                            return false;
                        const rowGroups = [];
                        const rows = [];
                        const oldRowGroupStructure = {};
                        // Collect all rows, whether they're direct children or inside row groups
                        tableNode.forEach((child, childOffset, childIndex) => {
                            if (child.type.name === "tableRowGroup") {
                                oldRowGroupStructure[childIndex] = child.childCount;
                                child.forEach((row) => {
                                    if (row.type.name === "tableRow") {
                                        rows.push(row);
                                    }
                                });
                            }
                            else if (child.type.name === "tableRow") {
                                oldRowGroupStructure[childIndex] = 1;
                                rows.push(child);
                            }
                        });
                        // Group the rows into tableRowGroup with rowspan logic
                        let rowSpanList = {};
                        for (let i = 0; i < rows.length; i++) {
                            rowSpanList[i + 1] = getMaximumRowSpan(rows[i]);
                        }
                        const rowGroupList = mergeOverlappingGroups(getRowGroupList(rows.length, rowSpanList));
                        const newRowGroupStructure = Object.assign({}, rowGroupList.map((group) => group.length));
                        if (!deepMatch(oldRowGroupStructure, newRowGroupStructure)) {
                            const nodeType = editor.schema.nodes.tableRowGroup;
                            const rowGroupMoreThanOne = rowGroupList.findIndex((group) => group.length > 1);
                            for (let i = 0; i < rowGroupList.length; i++) {
                                const rowGroup = rows.slice(Math.min(...rowGroupList[i]) - 1, Math.max(...rowGroupList[i]));
                                if (rowGroup.length > 0) {
                                    if (rowGroupMoreThanOne !== -1) {
                                        rowGroups.push(nodeType.createAndFill(null, rowGroup));
                                    }
                                    else {
                                        rowGroups.push(rowGroup[0]);
                                    }
                                }
                            }
                            const tableNodeType = editor.schema.nodes.table;
                            const tableNodeNew = tableNodeType.createAndFill(null, rowGroups);
                            tr.replaceWith(pos, pos + tableNode.nodeSize, tableNodeNew);
                            modified = true;
                        }
                        return false; // Do not descend into table children
                    });
                    return modified ? tr : null;
                },
            }),
        ];
    },
});
const getMaximumRowSpan = (row) => {
    let maxRowSpan = 0;
    row.forEach((child) => {
        const rowspan = child.attrs.rowspan || 1;
        if (rowspan > maxRowSpan) {
            maxRowSpan = rowspan;
        }
    });
    return maxRowSpan;
};
function deepMatch(obj1, obj2) {
    if (typeof obj1 !== "object" ||
        obj1 === null ||
        typeof obj2 !== "object" ||
        obj2 === null) {
        return obj1 === obj2;
    }
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    if (keys1.length !== keys2.length) {
        return false;
    }
    for (let key of keys1) {
        // @ts-ignore
        if (!obj2.hasOwnProperty(key) || !deepMatch(obj1[key], obj2[key])) {
            return false;
        }
    }
    return true;
}
const getRowGroupList = (totalRows, rowSpanList) => {
    const rowGroupListWithRowCount = [];
    for (let i = 1; i <= totalRows; i++) {
        const span = rowSpanList[i] || 1;
        const group = [];
        for (let j = 0; j < span && i + j <= totalRows; j++) {
            group.push(i + j);
        }
        rowGroupListWithRowCount.push(group);
    }
    return rowGroupListWithRowCount;
};
const mergeOverlappingGroups = (inputGroups) => {
    const result = [];
    for (const group of inputGroups) {
        let merged = false;
        const groupSet = new Set(group);
        for (let i = 0; i < result.length; i++) {
            const existingSet = new Set(result[i]);
            const intersection = Array.from(groupSet).some((val) => existingSet.has(val));
            if (intersection) {
                // Merge and update
                result[i] = Array.from(new Set([...result[i], ...group]));
                merged = true;
                break;
            }
        }
        if (!merged) {
            result.push([...group]);
        }
    }
    // Recursively merge in case earlier merges caused new overlaps
    const allSets = result.map((g) => new Set(g));
    for (let i = 0; i < allSets.length; i++) {
        for (let j = i + 1; j < allSets.length; j++) {
            const overlap = Array.from(allSets[i]).some((val) => allSets[j].has(val));
            if (overlap) {
                // Merge and restart process
                return mergeOverlappingGroups(result.map((g) => [...g]));
            }
        }
    }
    // Sort each group
    return result.map((g) => Array.from(new Set(g)).sort((a, b) => a - b));
};

const TablePlus = Table.extend({
    content: "(tableRowGroup|tableRow)+",
    addExtensions() {
        return [
            TableRowGroup,
        ];
    },
    renderHTML({ node, HTMLAttributes }) {
        const table = [
            "table",
            mergeAttributes(this.options.HTMLAttributes, HTMLAttributes, {
                border: 1,
            }),
            0,
        ];
        return table;
    },
    addNodeView() {
        return ({ node }) => {
            const dom = document.createElement('table');
            let maxCellCount = 0;
            node.forEach((child) => {
                if (child.type.name === 'tableRowGroup') {
                    child.forEach(row => {
                        if (row.type.name === 'tableRow') {
                            if (row.childCount > maxCellCount) {
                                maxCellCount = row.childCount;
                            }
                        }
                    });
                }
                else if (child.type.name === 'tableRow') {
                    if (child.childCount > maxCellCount) {
                        maxCellCount = child.childCount;
                    }
                }
            });
            dom.style.setProperty('--cell-count', maxCellCount.toString());
            return { dom, contentDOM: dom };
        };
    },
});

/**
 * This extension allows you to create table cells.
 * @see https://www.tiptap.dev/api/nodes/table-cell
 */
const TableCell = Node.create({
    name: 'tableCell',
    addOptions() {
        return {
            HTMLAttributes: {},
        };
    },
    content: 'block+',
    addAttributes() {
        return {
            colspan: {
                default: 1,
            },
            rowspan: {
                default: 1,
            },
            colwidth: {
                default: null,
                parseHTML: element => {
                    const colwidth = element.getAttribute('colwidth');
                    const value = colwidth
                        ? colwidth.split(',').map(width => parseInt(width, 10))
                        : null;
                    return value;
                },
            },
        };
    },
    tableRole: 'cell',
    isolating: true,
    parseHTML() {
        return [
            { tag: 'td' },
        ];
    },
    renderHTML({ HTMLAttributes }) {
        return ['td', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0];
    },
});

const TableCellPlus = TableCell.extend({
    addNodeView() {
        return ({ node }) => {
            const dom = document.createElement('td');
            let colspan = node.attrs.colspan;
            let rowspan = node.attrs.rowspan;
            const updateGrid = (colspan, rowspan) => {
                dom.style.gridColumn = `auto / span ${colspan || 1}`;
                dom.rowSpan = rowspan || 1;
                dom.setAttribute("colspan", `${colspan || 1}`);
            };
            updateGrid(colspan, rowspan);
            return {
                dom,
                contentDOM: dom,
                update(updatedNode) {
                    if (updatedNode.type.name !== 'tableCell') {
                        return false;
                    }
                    const updatedColspan = updatedNode.attrs.colspan;
                    if (updatedColspan !== colspan) {
                        colspan = updatedColspan;
                        updateGrid(updatedColspan, rowspan);
                    }
                    return true;
                },
            };
        };
    }
});

/**
 * This extension allows you to create table headers.
 * @see https://www.tiptap.dev/api/nodes/table-header
 */
const TableHeader = Node.create({
    name: 'tableHeader',
    addOptions() {
        return {
            HTMLAttributes: {},
        };
    },
    content: 'block+',
    addAttributes() {
        return {
            colspan: {
                default: 1,
            },
            rowspan: {
                default: 1,
            },
            colwidth: {
                default: null,
                parseHTML: element => {
                    const colwidth = element.getAttribute('colwidth');
                    const value = colwidth
                        ? colwidth.split(',').map(width => parseInt(width, 10))
                        : null;
                    return value;
                },
            },
        };
    },
    tableRole: 'header_cell',
    isolating: true,
    parseHTML() {
        return [
            { tag: 'th' },
        ];
    },
    renderHTML({ HTMLAttributes }) {
        return ['th', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0];
    },
});

const TableHeaderPlus = TableHeader.extend({
    addNodeView() {
        return ({ node }) => {
            const dom = document.createElement('th');
            let colspan = node.attrs.colspan;
            let rowspan = node.attrs.rowspan;
            const updateGrid = (colspan, rowspan) => {
                dom.style.gridColumn = `auto / span ${colspan || 1}`;
                dom.rowSpan = rowspan || 1;
                dom.setAttribute("colspan", `${colspan || 1}`);
            };
            updateGrid(colspan, rowspan);
            return {
                dom,
                contentDOM: dom,
                update(updatedNode) {
                    if (updatedNode.type.name !== 'tableHeader') {
                        return false;
                    }
                    const updatedColspan = updatedNode.attrs.colspan;
                    if (updatedColspan !== colspan) {
                        colspan = updatedColspan;
                        updateGrid(updatedColspan, rowspan);
                    }
                    return true;
                },
            };
        };
    }
});

/**
 * This extension allows you to create table rows.
 * @see https://www.tiptap.dev/api/nodes/table-row
 */
const TableRow = Node.create({
    name: 'tableRow',
    addOptions() {
        return {
            HTMLAttributes: {},
        };
    },
    content: '(tableCell | tableHeader)*',
    tableRole: 'row',
    parseHTML() {
        return [
            { tag: 'tr' },
        ];
    },
    renderHTML({ HTMLAttributes }) {
        return ['tr', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0];
    },
});

const TableRowPlus = TableRow.extend({
    addNodeView() {
        return ({ node }) => {
            const dom = document.createElement('tr');
            dom.style.display = 'grid';
            let previousChildCount = node.children.map(child => child.attrs.colspan).reduce((acc, curr) => acc + curr, 0);
            const updateGrid = (childNodeCount) => {
                dom.style.gridTemplateColumns = `repeat(${childNodeCount || 1}, 1fr)`;
            };
            updateGrid(previousChildCount);
            return {
                dom,
                contentDOM: dom,
                update(updatedNode) {
                    if (updatedNode.type.name !== 'tableRow') {
                        return false;
                    }
                    const updatedChildCount = updatedNode.children.map(child => child.attrs.colspan).reduce((acc, curr) => acc + curr, 0);
                    if (updatedChildCount !== previousChildCount) {
                        previousChildCount = updatedChildCount;
                        updateGrid(updatedChildCount);
                    }
                    return true;
                },
            };
        };
    },
});

const editorContent = {
  "type": "doc",
  "content": [
    {
      "type": "heading",
      "attrs": {
        "level": 1
      },
      "content": [
        {
          "type": "text",
          "text": "Tiptap Pagination"
        }
      ]
    },
    {
      "type": "table",
      "content": [
        {
          "type": "tableRow",
          "content": [
            {
              "type": "tableHeader",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Name"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableHeader",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Region"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableHeader",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Country"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "tableRow",
          "content": [
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Liberty Hays"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Araucanía"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Canada"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "tableRow",
          "content": [
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Isaiah White"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Aydın"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Brazil"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "tableRow",
          "content": [
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Aladdin Sosa"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Cheshire"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Australia"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "tableRow",
          "content": [
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Josiah Britt"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Bayern"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "New Zealand"
                    }
                  ]
                }
              ]
            }
          ]
        },
        {
          "type": "tableRow",
          "content": [
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Quynn Lester"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Banffshire"
                    }
                  ]
                }
              ]
            },
            {
              "type": "tableCell",
              "attrs": {
                "colspan": 1,
                "rowspan": 1,
                "colwidth": null
              },
              "content": [
                {
                  "type": "paragraph",
                  "content": [
                    {
                      "type": "text",
                      "text": "Vietnam"
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "type": "blockquote",
      "content": [
        {
          "type": "paragraph",
          "content": [
            {
              "type": "text",
              "text": "Start typing our content here..."
            }
          ]
        },
        {
          "type": "paragraph",
          "content": [
            {
              "type": "text",
              "text": "All working fine"
            }
          ]
        }
      ]
    },
    {
      "type": "paragraph",
      "content": [
        {
          "type": "text",
          "marks": [
            {
              "type": "bold"
            }
          ],
          "text": "Lorem Ipsum"
        },
        {
          "type": "text",
          "text": " is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum."
        }
      ]
    },
    {
      "type": "heading",
      "attrs": {
        "level": 2
      },
      "content": [
        {
          "type": "text",
          "text": "Why do we use it?"
        }
      ]
    },
    {
      "type": "paragraph",
      "content": [
        {
          "type": "text",
          "text": "It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters, as opposed to using 'Content here, content here', making it look like readable English. Many desktop publishing packages and web page editors now use Lorem Ipsum as their default model text, and a search for 'lorem ipsum' will uncover many web sites still in their infancy. Various versions have evolved over the years, sometimes by accident, sometimes on purpose (injected humour and the like)."
        }
      ]
    },
    {
      "type": "paragraph",
      "content": [
        {
          "type": "hardBreak"
        }
      ]
    },
    {
      "type": "heading",
      "attrs": {
        "level": 2
      },
      "content": [
        {
          "type": "text",
          "text": "Where does it come from?"
        }
      ]
    },
    {
      "type": "paragraph",
      "content": [
        {
          "type": "text",
          "text": 'Contrary to popular belief, Lorem Ipsum is not simply random text. It has roots in a piece of classical Latin literature from 45 BC, making it over 2000 years old. Richard McClintock, a Latin professor at Hampden-Sydney College in Virginia, looked up one of the more obscure Latin words, consectetur, from a Lorem Ipsum passage, and going through the cites of the word in classical literature, discovered the undoubtable source. Lorem Ipsum comes from sections 1.10.32 and 1.10.33 of "de Finibus Bonorum et Malorum" (The Extremes of Good and Evil) by Cicero, written in 45 BC. This book is a treatise on the theory of ethics, very popular during the Renaissance. The first line of Lorem Ipsum, "Lorem ipsum dolor sit amet..", comes from a line in section 1.10.32.'
        }
      ]
    },
    {
      "type": "paragraph",
      "content": [
        {
          "type": "text",
          "text": 'The standard chunk of Lorem Ipsum used since the 1500s is reproduced below for those interested. Sections 1.10.32 and 1.10.33 from "de Finibus Bonorum et Malorum" by Cicero are also reproduced in their exact original form, accompanied by English versions from the 1914 translation by H. Rackham.'
        }
      ]
    }
  ]
};

const editorInstance = atom(null);
atom({
  isOpen: false,
  prompt: "",
  isLoading: false,
  selectedText: "",
  position: { x: 0, y: 0 }
});
atom({
  isConnected: false,
  connectedUsers: [],
  documentId: ""
});
atom({
  showToolbar: true,
  currentPage: 1,
  totalPages: 1,
  wordCount: 0,
  characterCount: 0
});
computed(editorInstance, (editor) => editor !== null);
computed(editorInstance, (editor) => editor?.can().undo() ?? false);
computed(editorInstance, (editor) => editor?.can().redo() ?? false);

const TiptapEditor = ({
  documentId,
  websocketUrl = "ws://localhost:1234",
  className = ""
}) => {
  const [yDoc, setYDoc] = useState(new Y.Doc());
  const [provider, setProvider] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  console.log("Initializing WebSocket provider for:", documentId);
  const hp = new HocuspocusProvider({ url: websocketUrl, name: documentId });
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [
      StarterKit.configure({
        // @ts-ignore
        history: false,
        // Configure an included extension
        heading: {
          levels: [1, 2]
        },
        // Disable an included extension
        undoRedo: false
      }),
      Underline,
      TextStyle,
      Color,
      TablePlus,
      TableRowPlus,
      TableCellPlus,
      TableHeaderPlus,
      ListItem,
      Collaboration.configure({
        document: hp.document
      }),
      // CollaborationCaret.configure({
      //     provider: hp,
      //     user: {
      //         id: Math.random(),
      //         name: `User ${Math.random().toString(36).substr(2, 5)}`,
      //         color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
      //     },
      // }),
      PaginationPlus.configure({
        pageHeight: 842,
        pageGap: 20,
        pageBreakBackground: "var(--color-neutral-300)",
        pageHeaderHeight: 25,
        pageFooterHeight: 25,
        footerRight: "Made with ❤️ by Romik",
        footerLeft: "Page {page}",
        headerLeft: "Header Left",
        headerRight: "Header Right",
        marginTop: 30,
        marginBottom: 50,
        marginLeft: 70,
        marginRight: 70,
        contentMarginTop: 30,
        contentMarginBottom: 30
      })
    ],
    content: editorContent,
    editorProps: {
      attributes: {
        class: "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[200px]"
      }
    },
    onUpdate: ({ editor: editor2 }) => {
      console.log(editor2.getJSON());
    }
  }, [provider]);
  if (!editor) {
    return null;
  }
  const insertTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 4, withHeaderRow: true }).run();
  };
  const addColumnBefore = () => {
    editor.chain().focus().addColumnBefore().run();
  };
  const addColumnAfter = () => {
    editor.chain().focus().addColumnAfter().run();
  };
  const addRowBefore = () => {
    editor.chain().focus().addRowBefore().run();
  };
  const addRowAfter = () => {
    editor.chain().focus().addRowAfter().run();
  };
  const deleteTable = () => {
    editor.chain().focus().deleteTable().run();
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("div", { className: "sticky top-0 z-[10] -pt-8 px-4", children: /* @__PURE__ */ jsxs("div", { className: "border border-t-none flex flex-wrap gap-1 backdrop-blur-md", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-0.5", children: [
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: () => editor.chain().focus().undo().run(),
            children: /* @__PURE__ */ jsx(Undo, { className: "h-4 w-4" })
          }
        ),
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: () => editor.chain().focus().redo().run(),
            children: /* @__PURE__ */ jsx(Redo, { className: "h-4 w-4" })
          }
        ),
        /* @__PURE__ */ jsx("div", { className: "border-l mx-1" }),
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
            className: editor.isActive("heading", { level: 1 }) ? "bg-muted" : "",
            children: /* @__PURE__ */ jsx(Heading1, { className: "h-4 w-4" })
          }
        ),
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
            className: editor.isActive("heading", { level: 2 }) ? "bg-muted" : "",
            children: /* @__PURE__ */ jsx(Heading2, { className: "h-4 w-4" })
          }
        )
      ] }),
      /* @__PURE__ */ jsx("div", { className: "border-l mx-1" }),
      /* @__PURE__ */ jsx(
        Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: () => editor.chain().focus().toggleBold().run(),
          className: editor.isActive("bold") ? "bg-muted" : "",
          children: /* @__PURE__ */ jsx(Bold, { className: "h-4 w-4" })
        }
      ),
      /* @__PURE__ */ jsx(
        Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: () => editor.chain().focus().toggleItalic().run(),
          className: editor.isActive("italic") ? "bg-muted" : "",
          children: /* @__PURE__ */ jsx(Italic, { className: "h-4 w-4" })
        }
      ),
      /* @__PURE__ */ jsx(
        Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: () => editor.chain().focus().toggleUnderline().run(),
          className: editor.isActive("underline") ? "bg-muted" : "",
          children: /* @__PURE__ */ jsx(Underline$1, { className: "h-4 w-4" })
        }
      ),
      /* @__PURE__ */ jsx(
        Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: () => editor.chain().focus().toggleStrike().run(),
          className: editor.isActive("strike") ? "bg-muted" : "",
          children: /* @__PURE__ */ jsx(Strikethrough, { className: "h-4 w-4" })
        }
      ),
      /* @__PURE__ */ jsx(
        Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: () => editor.chain().focus().toggleCode().run(),
          className: editor.isActive("code") ? "bg-muted" : "",
          children: /* @__PURE__ */ jsx(Code, { className: "h-4 w-4" })
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "border-l mx-1" }),
      /* @__PURE__ */ jsx(
        Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: () => editor.chain().focus().toggleBulletList().run(),
          className: editor.isActive("bulletList") ? "bg-muted" : "",
          children: /* @__PURE__ */ jsx(List, { className: "h-4 w-4" })
        }
      ),
      /* @__PURE__ */ jsx(
        Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: () => editor.chain().focus().toggleOrderedList().run(),
          className: editor.isActive("orderedList") ? "bg-muted" : "",
          children: /* @__PURE__ */ jsx(ListOrdered, { className: "h-4 w-4" })
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "border-l mx-1" }),
      /* @__PURE__ */ jsx(
        Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: () => editor.chain().focus().toggleBlockquote().run(),
          className: editor.isActive("blockquote") ? "bg-muted" : "",
          children: /* @__PURE__ */ jsx(Quote, { className: "h-4 w-4" })
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "border-l mx-1" }),
      /* @__PURE__ */ jsx(
        Button,
        {
          variant: "ghost",
          size: "sm",
          onClick: insertTable,
          className: editor.isActive("table") ? "bg-muted" : "",
          children: /* @__PURE__ */ jsx(Table$1, { className: "h-4 w-4" })
        }
      ),
      editor.isActive("table") && /* @__PURE__ */ jsxs(Fragment$1, { children: [
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: addColumnBefore,
            className: "text-xs",
            children: "←Col"
          }
        ),
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: addColumnAfter,
            className: "text-xs",
            children: "Col→"
          }
        ),
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: addRowBefore,
            className: "text-xs",
            children: "↑Row"
          }
        ),
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: addRowAfter,
            className: "text-xs",
            children: "Row↓"
          }
        ),
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: deleteTable,
            className: "text-destructive",
            children: /* @__PURE__ */ jsx(Trash2, { className: "h-4 w-4" })
          }
        )
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "max-w-2xl mx-auto", children: /* @__PURE__ */ jsx(
      EditorContent,
      {
        editor,
        className: "w-full bg-white",
        id: "editor"
      }
    ) })
  ] });
};

const $$Astro = createAstro();
const prerender = false;
const $$id = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$id;
  const { id } = Astro2.params;
  return renderTemplate`${renderComponent($$result, "DashboardLayout", $$DashboardLayout, {}, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="fixed inset-0 z-[999] flex items-center justify-center bg-neutral-200/70 backdrop-blur-sm lg:hidden"> <div class="max-w-sm rounded-sm bg-white border p-4 text-center shadow-xl"> <h3 class="text-lg font-semibold text-black">Editor Not Available on Mobile</h3> <p class="mt-2 text-sm text-neutral-800">
This editor is designed for desktop use to ensure the best experience. Please switch
                to a larger screen to edit your document.
</p> <div class="mt-4 text-xs text-neutral-800">Optimized for desktop browsers</div> </div> </div> <div class="bg-neutral-300 py-20- h-full max-h-screen overflow-y-scroll"> ${renderComponent($$result2, "Editor", TiptapEditor, { "documentId": id, "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/editor/Editor", "client:component-export": "default" })} </div> ` })} ${renderScript($$result, "D:/work/lexa-history-reset/web/src/pages/document/[id].astro?astro&type=script&index=0&lang.ts")}`;
}, "D:/work/lexa-history-reset/web/src/pages/document/[id].astro", void 0);

const $$file = "D:/work/lexa-history-reset/web/src/pages/document/[id].astro";
const $$url = "/document/[id]";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
    __proto__: null,
    default: $$id,
    file: $$file,
    prerender,
    url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
