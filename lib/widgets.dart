import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'models.dart';

class ProgressRing extends StatelessWidget {
  final double value;
  final double size;
  final Color color;
  final Color track;
  final Widget? child;
  final double stroke;
  const ProgressRing(
      {super.key, required this.value, required this.size, required this.color, required this.track, this.child, this.stroke = 8});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: _RingPainter(value, color, track, stroke),
        child: Center(child: child),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  final double v;
  final Color c, t;
  final double s;
  _RingPainter(this.v, this.c, this.t, this.s);

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    final r = rect.deflate(s / 2);
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = s
      ..strokeCap = StrokeCap.round;
    canvas.drawArc(r, 0, math.pi * 2, false, p..color = t);
    if (v > 0) canvas.drawArc(r, -math.pi / 2, math.pi * 2 * v.clamp(0, 1), false, p..color = c);
  }

  @override
  bool shouldRepaint(_RingPainter o) => o.v != v || o.c != c || o.t != t;
}

Color paceColor(Pace p, ColorScheme cs) => switch (p) {
      Pace.done => const Color(0xFF16A34A),
      Pace.ahead => const Color(0xFF0D9488),
      Pace.onTrack => const Color(0xFF2563EB),
      Pace.behind => const Color(0xFFDC2626),
      Pace.notStarted => cs.outline,
    };

class PaceBadge extends StatelessWidget {
  final Pace pace;
  const PaceBadge(this.pace, {super.key});

  @override
  Widget build(BuildContext context) {
    final c = paceColor(pace, Theme.of(context).colorScheme);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(color: c.withValues(alpha: .12), borderRadius: BorderRadius.circular(99)),
      child: Text(pace.label, style: TextStyle(color: c, fontSize: 11, fontWeight: FontWeight.w700)),
    );
  }
}

class ResolutionCard extends StatelessWidget {
  final Resolution r;
  final VoidCallback onTap;
  const ResolutionCard({super.key, required this.r, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    final color = Color(r.color);
    final pace = paceOf(r.progress);
    return Card(
      color: cs.surfaceContainerLow,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Row(children: [
              Container(
                width: 44,
                height: 44,
                alignment: Alignment.center,
                decoration: BoxDecoration(color: color.withValues(alpha: .15), borderRadius: BorderRadius.circular(14)),
                child: Text(r.emoji, style: const TextStyle(fontSize: 22)),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(r.title,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 2),
                  Text('${r.category} · ${r.type.label}',
                      style: TextStyle(fontSize: 12, color: cs.onSurfaceVariant)),
                ]),
              ),
              Text('${(r.progress * 100).round()}%',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: color)),
            ]),
            const SizedBox(height: 14),
            ClipRRect(
              borderRadius: BorderRadius.circular(99),
              child: LinearProgressIndicator(
                value: r.progress,
                minHeight: 8,
                color: color,
                backgroundColor: color.withValues(alpha: .15),
              ),
            ),
            const SizedBox(height: 10),
            Row(children: [
              Expanded(child: Text(r.progressLabel, style: TextStyle(fontSize: 13, color: cs.onSurfaceVariant))),
              if (r.type == ResType.habit && r.streak > 0) ...[
                Text('🔥 ${r.streak}', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600)),
                const SizedBox(width: 8),
              ],
              PaceBadge(pace),
            ]),
          ]),
        ),
      ),
    );
  }
}
