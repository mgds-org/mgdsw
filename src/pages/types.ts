export interface PageHandle {
    element: HTMLElement;
    destroy?: () => void;
}
