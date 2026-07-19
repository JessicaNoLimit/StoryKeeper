import { createHttpError } from '../utils/http-error.js';
import { createSupabaseAnonClient } from '../providers/database/supabase-client.js';
import { getMonthRange, isValidDateString } from '../utils/date.js';

const JOURNAL_ENTRY_SELECT_COLUMNS = [
  'id',
  'user_id',
  'title',
  'content',
  'entry_date',
  'created_at',
  'updated_at',
].join(', ');

function cleanText(value) {
  return value.trim();
}

function normalizeTitle(value) {
  if (value === undefined) {
    return undefined;
  }

  if (value === null) {
    return null;
  }

  const normalized = cleanText(value);
  return normalized === '' ? null : normalized;
}

function normalizeContent(value) {
  return cleanText(value);
}

function normalizeTimestamp(value) {
  if (typeof value !== 'string') {
    return value;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString();
}

function normalizeEntry(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    content: row.content,
    entry_date: row.entry_date,
    created_at: normalizeTimestamp(row.created_at),
    updated_at: normalizeTimestamp(row.updated_at),
  };
}

function resolveMonthScope({ year, month } = {}) {
  const now = new Date();
  const resolvedYear = year ?? now.getUTCFullYear();
  const resolvedMonth = month ?? now.getUTCMonth() + 1;
  return {
    year: resolvedYear,
    month: resolvedMonth,
    ...getMonthRange(resolvedYear, resolvedMonth),
  };
}

export function createJournalService({
  createClient = createSupabaseAnonClient,
} = {}) {
  return {
    async createEntry({ user, accessToken, entryData }) {
      const client = createClient(accessToken);
      const payload = {
        user_id: user.id,
        title: normalizeTitle(entryData.title ?? null),
        content: normalizeContent(entryData.content),
        entry_date: entryData.entry_date,
      };

      const { data, error } = await client
        .from('journal_entries')
        .insert(payload)
        .select(JOURNAL_ENTRY_SELECT_COLUMNS)
        .single();

      if (error) {
        if (error.code === '23514') {
          throw createHttpError(
            422,
            'VALIDATION_ERROR',
            'La entrada no cumple las reglas de validaci\u00f3n',
          );
        }

        throw createHttpError(
          503,
          'SERVICE_UNAVAILABLE',
          'No se pudo guardar la entrada',
        );
      }

      return normalizeEntry(data);
    },

    async listEntries({ user, accessToken, filters }) {
      const client = createClient(accessToken);
      const { date, start_date, end_date, page, limit } = filters;
      const offset = (page - 1) * limit;
      const end = offset + limit - 1;

      let query = client
        .from('journal_entries')
        .select(JOURNAL_ENTRY_SELECT_COLUMNS, { count: 'exact' })
        .eq('user_id', user.id)
        .order('entry_date', { ascending: false })
        .order('created_at', { ascending: false });

      if (date) {
        query = query.eq('entry_date', date);
      } else {
        if (start_date) {
          query = query.gte('entry_date', start_date);
        }

        if (end_date) {
          query = query.lte('entry_date', end_date);
        }
      }

      query = query.range(offset, end);

      const { data, error, count } = await query;

      if (error) {
        throw createHttpError(
          503,
          'SERVICE_UNAVAILABLE',
          'No se pudieron cargar las entradas',
        );
      }

      const total = count ?? data?.length ?? 0;

      return {
        entries: (data ?? []).map(normalizeEntry),
        pagination: {
          page,
          limit,
          total,
          total_pages: total === 0 ? 1 : Math.ceil(total / limit),
        },
      };
    },

    async getEntry({ user, accessToken, entryId }) {
      const client = createClient(accessToken);
      const { data, error } = await client
        .from('journal_entries')
        .select(JOURNAL_ENTRY_SELECT_COLUMNS)
        .eq('id', entryId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        throw createHttpError(
          503,
          'SERVICE_UNAVAILABLE',
          'No se pudo cargar la entrada',
        );
      }

      if (!data) {
        throw createHttpError(
          404,
          'RESOURCE_NOT_FOUND',
          'La entrada no existe o no te pertenece',
        );
      }

      return normalizeEntry(data);
    },

    async updateEntry({ user, accessToken, entryId, entryData }) {
      const client = createClient(accessToken);
      const payload = {};

      if (entryData.title !== undefined) {
        payload.title = normalizeTitle(entryData.title);
      }

      if (entryData.content !== undefined) {
        payload.content = normalizeContent(entryData.content);
      }

      if (entryData.entry_date !== undefined) {
        payload.entry_date = entryData.entry_date;
      }

      const { data, error } = await client
        .from('journal_entries')
        .update(payload)
        .eq('id', entryId)
        .eq('user_id', user.id)
        .select(JOURNAL_ENTRY_SELECT_COLUMNS)
        .maybeSingle();

      if (error) {
        if (error.code === '23514') {
          throw createHttpError(
            422,
            'VALIDATION_ERROR',
            'La entrada no cumple las reglas de validaci\u00f3n',
          );
        }

        throw createHttpError(
          503,
          'SERVICE_UNAVAILABLE',
          'No se pudo actualizar la entrada',
        );
      }

      if (!data) {
        throw createHttpError(
          404,
          'RESOURCE_NOT_FOUND',
          'La entrada no existe o no te pertenece',
        );
      }

      return normalizeEntry(data);
    },

    async deleteEntry({ user, accessToken, entryId }) {
      const client = createClient(accessToken);
      const { data, error } = await client
        .from('journal_entries')
        .delete()
        .eq('id', entryId)
        .eq('user_id', user.id)
        .select('id')
        .maybeSingle();

      if (error) {
        throw createHttpError(
          503,
          'SERVICE_UNAVAILABLE',
          'No se pudo eliminar la entrada',
        );
      }

      if (!data) {
        throw createHttpError(
          404,
          'RESOURCE_NOT_FOUND',
          'La entrada no existe o no te pertenece',
        );
      }

      return null;
    },

    async getDailyStory({ user, accessToken, date }) {
      const client = createClient(accessToken);
      const { data, error } = await client
        .from('journal_entries')
        .select(JOURNAL_ENTRY_SELECT_COLUMNS)
        .eq('user_id', user.id)
        .eq('entry_date', date)
        .order('created_at', { ascending: true })
        .order('id', { ascending: true });

      if (error) {
        throw createHttpError(
          503,
          'SERVICE_UNAVAILABLE',
          'No se pudo cargar la historia del d\u00eda',
        );
      }

      const entries = (data ?? []).map(normalizeEntry);

      return {
        date,
        entries_count: entries.length,
        entries,
      };
    },

    async listActivityDays({ user, accessToken, filters }) {
      const client = createClient(accessToken);
      const { year, month, startDate, endDate } = resolveMonthScope(filters);

      const { data, error } = await client
        .from('journal_entries')
        .select('entry_date')
        .eq('user_id', user.id)
        .gte('entry_date', startDate)
        .lte('entry_date', endDate);

      if (error) {
        throw createHttpError(
          503,
          'SERVICE_UNAVAILABLE',
          'No se pudieron cargar los d\u00edas con actividad',
        );
      }

      const grouped = new Map();
      for (const row of data ?? []) {
        if (!row?.entry_date || !isValidDateString(row.entry_date)) {
          continue;
        }

        grouped.set(row.entry_date, (grouped.get(row.entry_date) ?? 0) + 1);
      }

      return {
        year,
        month,
        days: Array.from(grouped.entries())
          .map(([date, entries_count]) => ({ date, entries_count }))
          .sort((left, right) => left.date.localeCompare(right.date)),
      };
    },
  };
}

export const journalService = createJournalService();
