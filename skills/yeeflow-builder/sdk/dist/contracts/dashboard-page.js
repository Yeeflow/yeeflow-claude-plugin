/** Ext2 is an object in a definition and a JSON string in the MCP carrier. */
export function hasDashboardSourceExtension(extension) {
    if (typeof extension === 'string') {
        try {
            extension = JSON.parse(extension);
        }
        catch {
            return false;
        }
    }
    return extension !== null && typeof extension === 'object' && !Array.isArray(extension)
        && Object.hasOwn(extension, 'src') && extension.src === true;
}
