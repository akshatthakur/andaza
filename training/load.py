# Opens the Recipe1MSubs files. They're Python pickles, which can run code when loaded, so only the few types they need are allowed.
import pickle
class Vocab: pass
class U(pickle.Unpickler):
    def find_class(s,m,n):
        if (m.split('.')[0]=='numpy' and n in('_reconstruct','ndarray','dtype','scalar')): return super().find_class(m.replace('numpy.core','numpy._core'),n)
        if (m,n) in {('collections','defaultdict'),('collections','OrderedDict'),('builtins','list'),('builtins','set')}: return super().find_class(m,n)
        if n in('Vocabulary','Vocab'): return Vocab
        raise Exception(('blocked',m,n))
L=lambda f:U(open('data/'+f+'.pkl','rb')).load()
