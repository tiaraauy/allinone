import 'package:flutter_test/flutter_test.dart';
import 'package:resolusi2027/models.dart';

void main() {
  test('target progress', () {
    final r = Resolution(id: '1', title: 'Baca', target: 24)..logs.add(LogEntry(DateTime(2027), 6));
    expect(r.progress, 0.25);
  });
  test('json roundtrip', () {
    final r = Resolution(id: '1', title: 'Olahraga', type: ResType.habit, habitDays: {'2027-01-01'});
    final back = Resolution.decodeAll(Resolution.encodeAll([r])).single;
    expect(back.type, ResType.habit);
    expect(back.habitDays, {'2027-01-01'});
  });
  test('pace', () {
    expect(paceOf(0.1, DateTime(2026, 12, 29)), Pace.notStarted);
    expect(paceOf(0.1, DateTime(2027, 7, 2)), Pace.behind);
    expect(paceOf(0.5, DateTime(2027, 7, 2)), Pace.onTrack);
  });
}
