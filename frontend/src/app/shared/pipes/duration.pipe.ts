import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'duration',
  standalone: true,
  pure: true,
})
export class DurationPipe implements PipeTransform {
  transform(seconds: number | null | undefined, lang: string = 'ar'): string {
    if (seconds == null || seconds < 0) {
      return '';
    }

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    if (lang === 'ar') {
      return this.formatArabic(hours, minutes, remainingSeconds);
    }
    if (lang === 'fr') {
      return this.formatFrench(hours, minutes, remainingSeconds);
    }
    return this.formatEnglish(hours, minutes, remainingSeconds);
  }

  private formatArabic(hours: number, minutes: number, seconds: number): string {
    const parts: string[] = [];
    if (hours > 0) {
      parts.push(`${hours} س`);
    }
    if (minutes > 0) {
      parts.push(`${minutes} د`);
    }
    if (seconds > 0 && hours === 0) {
      parts.push(`${seconds} ث`);
    }
    return parts.length > 0 ? parts.join(' ') : '0 د';
  }

  private formatFrench(hours: number, minutes: number, seconds: number): string {
    const parts: string[] = [];
    if (hours > 0) {
      parts.push(`${hours}h`);
    }
    if (minutes > 0) {
      parts.push(`${minutes}min`);
    }
    if (seconds > 0 && hours === 0) {
      parts.push(`${seconds}s`);
    }
    return parts.length > 0 ? parts.join(' ') : '0min';
  }

  private formatEnglish(hours: number, minutes: number, seconds: number): string {
    const parts: string[] = [];
    if (hours > 0) {
      parts.push(`${hours}h`);
    }
    if (minutes > 0) {
      parts.push(`${minutes}m`);
    }
    if (seconds > 0 && hours === 0) {
      parts.push(`${seconds}s`);
    }
    return parts.length > 0 ? parts.join(' ') : '0m';
  }
}
