import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timeAgo',
  standalone: true,
  pure: true,
})
export class TimeAgoPipe implements PipeTransform {
  private readonly units: { key: string; seconds: number; ar: string; arPlural: string }[] = [
    { key: 'year', seconds: 31536000, ar: 'سنة', arPlural: 'سنوات' },
    { key: 'month', seconds: 2592000, ar: 'شهر', arPlural: 'أشهر' },
    { key: 'week', seconds: 604800, ar: 'أسبوع', arPlural: 'أسابيع' },
    { key: 'day', seconds: 86400, ar: 'يوم', arPlural: 'أيام' },
    { key: 'hour', seconds: 3600, ar: 'ساعة', arPlural: 'ساعات' },
    { key: 'minute', seconds: 60, ar: 'دقيقة', arPlural: 'دقائق' },
    { key: 'second', seconds: 1, ar: 'ثانية', arPlural: 'ثوانٍ' },
  ];

  transform(value: string | Date | null | undefined, lang: string = 'ar'): string {
    if (!value) {
      return '';
    }

    const date = value instanceof Date ? value : new Date(value);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 0) {
      return lang === 'ar' ? 'في المستقبل' : lang === 'fr' ? 'dans le futur' : 'in the future';
    }

    if (diffInSeconds < 5) {
      return lang === 'ar' ? 'الآن' : lang === 'fr' ? "à l'instant" : 'just now';
    }

    for (const unit of this.units) {
      const count = Math.floor(diffInSeconds / unit.seconds);
      if (count >= 1) {
        return this.format(count, unit, lang);
      }
    }

    return lang === 'ar' ? 'الآن' : lang === 'fr' ? "à l'instant" : 'just now';
  }

  private format(
    count: number,
    unit: { key: string; seconds: number; ar: string; arPlural: string },
    lang: string,
  ): string {
    if (lang === 'ar') {
      if (count === 1) {
        return `منذ ${unit.ar} واحدة`;
      }
      if (count === 2) {
        return `منذ ${unit.ar}ين`;
      }
      if (count >= 3 && count <= 10) {
        return `منذ ${count} ${unit.arPlural}`;
      }
      return `منذ ${count} ${unit.ar}`;
    }

    if (lang === 'fr') {
      const frUnits: Record<string, string[]> = {
        year: ['an', 'ans'],
        month: ['mois', 'mois'],
        week: ['semaine', 'semaines'],
        day: ['jour', 'jours'],
        hour: ['heure', 'heures'],
        minute: ['minute', 'minutes'],
        second: ['seconde', 'secondes'],
      };
      const [singular, plural] = frUnits[unit.key];
      return `il y a ${count} ${count === 1 ? singular : plural}`;
    }

    const enUnits: Record<string, string[]> = {
      year: ['year', 'years'],
      month: ['month', 'months'],
      week: ['week', 'weeks'],
      day: ['day', 'days'],
      hour: ['hour', 'hours'],
      minute: ['minute', 'minutes'],
      second: ['second', 'seconds'],
    };
    const [singular, plural] = enUnits[unit.key];
    return `${count} ${count === 1 ? singular : plural} ago`;
  }
}
