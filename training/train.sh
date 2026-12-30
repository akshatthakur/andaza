# About 15 minutes on two CPU cores, and 4 GB of disk for the teachers' answers (safe to delete after).
set -e
python prep.py
for s in 21 22 23 24 25; do [ $((s % 2)) = 0 ] && d=.5 || d=.4; DUMP=1 TAG=teacher$s DR=$d python train.py $s 128 7; done
python average.py teacher21 teacher22 teacher23 teacher24 teacher25
TEST=1 TAG=model DIST=data/soft.pkl DR=.1 LR=2e-3 python train.py 3 64 12
python export.py
