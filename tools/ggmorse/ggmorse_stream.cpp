// Weltempfänger: ggmorse als Datenstrom-Dekoder.
// Liest 16-Bit-PCM (mono, little endian) von stdin, schreibt dekodierte Zeichen und Statistik auf stdout:
//   T<zeichen>\n   bzw.  S <tonhoehe_hz> <tempo_wpm> <schwelle>\n
// Aufruf: ggmorse_stream <abtastrate>
#include "ggmorse/ggmorse.h"
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <unistd.h>
#include <fcntl.h>

int main(int argc, char ** argv) {
    float rate = argc > 1 ? atof(argv[1]) : 12000.0f;
    int out = dup(1);
    FILE * fout = fdopen(out, "w");
    freopen("/dev/null", "w", stdout);   // ggmorse schreibt selbst auf stdout – umleiten

    GGMorse::Parameters p { rate, rate, GGMorse::kDefaultSamplesPerFrame, GGMORSE_SAMPLE_FORMAT_I16, GGMORSE_SAMPLE_FORMAT_I16 };
    GGMorse gg(p);
    auto pd = gg.getDefaultParametersDecode();
    pd.frequency_hz = -1; pd.speed_wpm = -1;
    pd.frequencyRangeMin_hz = 200; pd.frequencyRangeMax_hz = 1500;
    pd.applyFilterHighPass = true; pd.applyFilterLowPass = true;
    gg.setParametersDecode(pd);

    long gelesen = 0, letzteStat = 0;
    GGMorse::CBWaveformInp cb = [&](void * data, uint32_t nMax) -> int {
        GGMorse::TxRx rx;
        if (gg.takeRxData(rx) > 0) {
            for (auto c : rx) fprintf(fout, "T%c\n", (char) c);
            fflush(fout);
        }
        if (gelesen - letzteStat > rate) {
            letzteStat = gelesen;
            const auto & st = gg.getStatistics();
            fprintf(fout, "S %.1f %.1f %.3f\n", st.estimatedPitch_Hz, st.estimatedSpeed_wpm, st.signalThreshold);
            fflush(fout);
        }
        uint32_t n = 0;
        while (n < nMax) {
            ssize_t r = read(0, (char *) data + n, nMax - n);
            if (r <= 0) return 0;
            n += r;
        }
        gelesen += n / 2;
        return (int) n;
    };
    while (gg.decode(cb)) {}
    GGMorse::TxRx rx;
    if (gg.takeRxData(rx) > 0) { for (auto c : rx) fprintf(fout, "T%c\n", (char) c); fflush(fout); }
    return 0;
}
