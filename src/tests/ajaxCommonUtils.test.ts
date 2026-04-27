import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test'
import { getAjaxSubmit } from '../util/ajaxCommonUtils'

describe('getAjaxSubmit()', () => {
    const originalFetch = globalThis.fetch

    beforeEach(() => {
        document.body.innerHTML = ''
    })

    afterEach(() => {
        globalThis.fetch = originalFetch
    })

    test('builds ajax endpoint when apiServer has no trailing slash', async () => {
        const fetchMock = mock(async (input: RequestInfo | URL) => {
            expect(String(input)).toBe(
                'https://api.example.com/api/ajax_content/demo'
            )
            return new Response(JSON.stringify({ ok: true }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            })
        })
        globalThis.fetch = fetchMock as unknown as typeof fetch

        const setUiAjaxConfiguration = mock(() => {})
        const submit = getAjaxSubmit(
            setUiAjaxConfiguration,
            {},
            [],
            '/demo',
            { apiServer: 'https://api.example.com' }
        )

        await submit()

        expect(fetchMock).toHaveBeenCalledTimes(1)
    })

    test('builds ajax endpoint when apiServer has trailing slash', async () => {
        const fetchMock = mock(async (input: RequestInfo | URL) => {
            expect(String(input)).toBe(
                'https://api.example.com/api/ajax_content/demo'
            )
            return new Response(JSON.stringify({ ok: true }), {
                status: 200,
                headers: { 'content-type': 'application/json' },
            })
        })
        globalThis.fetch = fetchMock as unknown as typeof fetch

        const setUiAjaxConfiguration = mock(() => {})
        const submit = getAjaxSubmit(
            setUiAjaxConfiguration,
            {},
            [],
            'demo',
            { apiServer: 'https://api.example.com/' }
        )

        await submit()

        expect(fetchMock).toHaveBeenCalledTimes(1)
    })
})
